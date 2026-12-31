"""Isolated real HTTP backend for browser regression; credentials go only to the parent pipe."""
import json
import secrets
from pathlib import Path
import sys
import tempfile
from wsgiref.simple_server import make_server, WSGIRequestHandler

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))
from app import ProgressAPI, create_user
from tutor import Tutor


class BrowserTutor(Tutor):
    """The browser exercises the actual relay without a network provider."""
    def upstream(self, model, chat, stream=False):
        if stream:
            yield '先看 $x^2$。'
            yield '再代入条件。<b>保持纯文本</b>'
        elif len(chat) == 1:
            yield 'OK'
        elif 'answers' in chat[0]['content']:
            yield '{"answers":["B"]}'
        else:
            yield json.dumps({'items':[{'stem':'求 $2+3$。', 'options':['3','5','6','7'],
                                       'answer':'B', 'analysis':'直接相加。', 'concept':'加法'}]})


class QuietHandler(WSGIRequestHandler):
    def log_message(self, *args):
        pass


with tempfile.TemporaryDirectory(prefix='zhixing-test-api-') as temporary:
    database = Path(temporary) / 'progress.sqlite3'
    key = create_user(database, 'browser-test')
    token = secrets.token_urlsafe(32)
    tutor = BrowserTutor('http://localhost:1/v1', '', token, ['test-text', 'test-next'], 'test-vision')
    api = ProgressAPI(database, [sys.argv[1]], tutor)
    with make_server('127.0.0.1', 0, api, handler_class=QuietHandler) as server:
        print(json.dumps({'url': f'http://127.0.0.1:{server.server_port}', 'key': key, 'ai': token}), flush=True)
        server.serve_forever()
