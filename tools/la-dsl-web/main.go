//go:build js && wasm

package main

import (
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"syscall/js"

	"github.com/neumathe/la-dsl/bank"
	"github.com/neumathe/la-dsl/dsl"
	"github.com/neumathe/la-dsl/ladsl"
)

type chapter struct {
	Number int      `json:"number"`
	Title  string   `json:"title"`
	Keys   []string `json:"keys"`
}

type request struct {
	Action  string
	Key     string
	Seed    string
	Answers map[string]string
}

// This is a stable namespace for local practice seeds, not a server secret.
var service = ladsl.NewService("zhixing.linear-practice.v1")

// Bound numeric inputs before passing them to big.Rat. The practice form
// accepts ordinary integers, fractions and decimals, without exponents.
var scalar = regexp.MustCompile(`^[+-]?([0-9]+(/[+-]?[0-9]+|\.[0-9]*)?|\.[0-9]+)$`)

func execute(req request) (any, error) {
	switch req.Action {
	case "catalog":
		var chapters []chapter
		for _, number := range bank.PublishedChapterNos() {
			chapters = append(chapters, chapter{number, bank.ChapterTitle(number), bank.PublishedKeysByChapter(number)})
		}
		return chapters, nil
	case "roll":
		return service.RollQuestion(req.Key, req.Seed)
	case "grade":
		for _, answer := range req.Answers {
			normalized := dsl.NormalizeUserAnswer(answer)
			for strings.HasPrefix(normalized, "(") && strings.HasSuffix(normalized, ")") {
				normalized = normalized[1 : len(normalized)-1]
			}
			if strings.TrimSpace(answer) == "" {
				continue
			}
			if len(answer) > 128 || strings.ContainsAny(answer, ",，") || !scalar.MatchString(normalized) {
				return nil, errors.New("每空请输入一个整数、分数或小数，例如 -2、-3/2 或 0.25。")
			}
		}
		result, err := service.Judge(req.Key, req.Seed, req.Answers, nil)
		if err != nil {
			return nil, err
		}
		explanation, err := service.Explain(req.Key, req.Seed)
		if err != nil {
			return nil, err
		}
		return struct {
			Result   *dsl.JudgeResult        `json:"result"`
			Solution string                  `json:"solution"`
		}{result, explanation.Solution}, nil
	default:
		return nil, errors.New("未知的练习操作")
	}
}

func dispatch(_ js.Value, args []js.Value) (response any) {
	defer func() {
		if recover() != nil {
			response = `{"error":"计算未完成，请重试或换一道题。"}`
		}
	}()
	var req request
	err := json.Unmarshal([]byte(args[0].String()), &req)
	var result any
	if err == nil {
		result, err = execute(req)
	}
	reply := map[string]any{"value": result}
	if err != nil {
		reply = map[string]any{"error": err.Error()}
	}
	data, err := json.Marshal(reply)
	if err != nil {
		return `{"error":"无法读取练习结果。"}`
	}
	return string(data)
}

func main() {
	js.Global().Set("zhixingLinearPractice", js.FuncOf(dispatch))
	select {}
}
