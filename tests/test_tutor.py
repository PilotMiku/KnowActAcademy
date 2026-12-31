import base64
from concurrent.futures import ThreadPoolExecutor
import io
import json
from pathlib import Path
import secrets
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))
from app import ProgressAPI
from tutor import Tutor, TutorError


class Reply(io.BytesIO):
    status = 200

    @classmethod
    def message(cls, obj):
        choice = {'message': {'content': json.dumps(obj)}}
        return cls(json.dumps({'choices': [choice]}).encode())


class TutorTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.db = Path(tmp.name) / 'usage.sqlite3'
        self.origin = 'https://study.example'
        self.token = secrets.token_urlsafe(32)
        self.tutor = Tutor('https://provider.example/v1', 'private-model-key', self.token, ['math'], 'vision', daily=5)
        self.api = ProgressAPI(self.db, [self.origin], self.tutor)
        self.chat = {'question':'求极限', 'prompt':'怎么做？', 'model':'math'}
        self.generate = {'question':'练加法', 'count':1, 'kind':'single', 'style':'variant', 'stars':2}
        self.item = {'stem':'2+3 等于多少？', 'options':['3','5','6','7'], 'concept':'加法',
                     'answer':'B', 'analysis':'直接相加'}

    def request(self, endpoint='models', data=None, token=None, **overrides):
        blob = json.dumps(data).encode()
        env = dict(PATH_INFO='/v1/ai/'+endpoint, REQUEST_METHOD='POST' if data is not None else 'GET',
                   HTTP_AUTHORIZATION='Bearer '+(token or self.token), HTTP_ORIGIN=self.origin,
                   CONTENT_TYPE='application/json', CONTENT_LENGTH=str(len(blob)), **{'wsgi.input':io.BytesIO(blob)})
        env.update(overrides)
        response = {}
        def start(status, headers):
            response.update(code=int(status.split()[0]), headers=dict(headers))
        raw = b''.join(self.api(env,start))
        self.assertNotIn(self.token.encode(),raw)
        self.assertNotIn(b'private-model-key',raw)
        response['body'] = [json.loads(line) for line in raw.splitlines()]
        return response

    def test_disabled_access_and_preflight(self):
        self.assertEqual(self.request(token='incorrect')['code'],401)
        self.assertEqual(self.request(HTTP_ORIGIN='https://other.example')['code'],403)
        result = self.request('chat',REQUEST_METHOD='OPTIONS',HTTP_ACCESS_CONTROL_REQUEST_METHOD='POST')
        self.assertEqual(result['code'],200)
        self.assertEqual(self.request()['body'][0]['models'],['math'])
        self.assertEqual(self.request(PATH_INFO='/v1/progress')['code'],401)
        self.api = ProgressAPI(self.db,[self.origin])
        self.assertEqual(self.request()['code'],404)

    @patch('tutor.http.client.HTTPSConnection')
    def test_stream_selects_vision_and_stops_safely(self, connection):
        image = 'data:image/webp;base64,'+base64.b64encode(b'RIFF....WEBP...').decode()
        frames = [json.dumps({'choices':[{'delta':{'content':s}}]}) for s in ('想一想','定义域')]
        upstream = connection.return_value
        upstream.getresponse.return_value = Reply((''.join('data: '+line+'\n\n' for line in frames)+'data: [DONE]\n\n').encode())
        result = self.request('chat',dict(self.chat,images=[image],task='hint'))
        self.assertEqual(result['body'],[{'delta':'想一想'},{'delta':'定义域'},{'done':True,'remaining':4}])
        method, path, body, headers = upstream.request.call_args.args
        self.assertEqual((method,path),('POST','/v1/chat/completions'))
        self.assertEqual(headers['Authorization'],'Bearer private-model-key')
        payload = json.loads(body)
        self.assertEqual(payload['model'],'vision')
        self.assertEqual(payload['messages'][1]['content'][1]['image_url']['url'],image)
        self.assertIn('不能透露',payload['messages'][0]['content'])
        self.assertTrue(upstream.close.called)
        upstream.getresponse.return_value = Reply(b'')
        self.assertIn('error',self.request('chat',self.chat)['body'][0])

    @patch('tutor.http.client.HTTPSConnection')
    def test_invalid_data_never_reaches_provider(self, connection):
        for extra in [{'model':'not-allowed'}, {'images':['https://example.org']}, {'history':[{}]},
                      {'task':'other'}, {'prompt':'x'*1501}, {'question':''}]:
            self.assertEqual(self.request('chat',dict(self.chat,**extra))['code'],400)
        self.assertEqual(self.request('variants',dict(self.generate,count=100))['code'],400)
        self.assertEqual(self.request()['body'][0]['remaining'],5)
        connection.assert_not_called()

    @patch('tutor.http.client.HTTPSConnection')
    def test_cross_check_does_not_receive_solution(self, connection):
        upstream = connection.return_value
        upstream.getresponse.side_effect = [Reply.message({'items':[self.item]}),Reply.message({'answers':['B']}),
                                            Reply.message({'items':[self.item]}),Reply.message({'answers':['C']})]
        result = self.request('variants',self.generate)
        self.assertEqual(result['body'][0]['items'][0]['answer'],'B')
        check = json.loads(upstream.request.call_args.args[2])['messages'][1]['content']
        self.assertEqual(json.loads(check),[{'stem':self.item['stem'],'options':self.item['options']}])
        mismatch = self.request('variants',self.generate)
        self.assertEqual(mismatch['code'],502)
        self.assertNotIn('items',mismatch['body'][0])
        self.assertEqual(self.request('variants',self.generate)['code'],429)
        self.assertEqual(upstream.request.call_count,4)

    @patch('tutor.http.client.HTTPSConnection')
    def test_unusable_questions_and_provider_errors(self, connection):
        upstream = connection.return_value
        duplicate = dict(self.item,options=['1','2',' 2 ','3'])
        upstream.getresponse.side_effect = [Reply.message({'items':[duplicate]}),Reply.message({'items':[]}),
                                            TimeoutError(),Reply.message({'items':[dict(self.item,options=[],answer='5')]})]
        for _ in range(2):
            self.assertEqual(self.request('variants', self.generate)['code'],502)
        self.assertEqual(self.request('test',{})['code'],502)
        self.tutor.daily += 1
        self.assertEqual(self.request('variants',dict(self.generate,kind='solution'))['code'],200)

    def test_parallel_reservations(self):
        def attempt(_):
            try:
                self.tutor.reserve(self.db,1)
                return True
            except TutorError:
                return False
        with ThreadPoolExecutor(6) as workers:
            self.assertEqual(sum(workers.map(attempt,range(12))),5)
        self.assertEqual(self.request()['body'][0]['remaining'],0)

    def test_server_only_upstream(self):
        for value in ('http://example.com/v1','https://example.com/v1?key=abc','https://user@example.com'):
            with self.assertRaises(ValueError):
                Tutor(value,'key',self.token,['model'])
        with self.assertRaises(ValueError):
            Tutor('https://example.com/v1',self.token,self.token,['model'])
