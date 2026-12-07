// Read one rendered PDF page per line and return one JSON line per page.
import Foundation
import Vision

while let path = readLine() {
    autoreleasepool {
        do {
            let request = VNRecognizeTextRequest()
            request.recognitionLevel = .accurate
            request.recognitionLanguages = ["zh-Hans", "en-US"]
            try VNImageRequestHandler(url: URL(fileURLWithPath: path)).perform([request])
            let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
            let data = try JSONEncoder().encode(lines)
            print(String(decoding: data, as: UTF8.self))
        } catch {
            FileHandle.standardError.write(Data("\(error)\n".utf8))
            print("null")
        }
        fflush(stdout)
    }
}
