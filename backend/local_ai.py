"""Run a personal AI relay on this computer without storing a provider key in the browser."""
import argparse
from contextlib import ExitStack
from functools import partial
import getpass
import os
from pathlib import Path
import secrets
import sys
import threading
from wsgiref.simple_server import make_server
from app import ProgressAPI, Tutor


def main():
    parser = argparse.ArgumentParser(description='启动知行学习本机 AI 服务')
    parser.add_argument('--port', type=int, default=8787)
    parser.add_argument('--with-site', action='store_true', help='同时启动本机网页，退出时一起关闭')
    parser.add_argument('--origin', default='http://127.0.0.1:4188', help='知行学习所在的网页来源，不带路径')
    args = parser.parse_args()
    base = os.getenv('ZHIXING_AI_BASE') or input('模型接口地址，含版本路径，例如 https://api.openai.com/v1  ').strip()
    models = os.getenv('ZHIXING_AI_MODELS') or input('模型 ID，多个模型用英文逗号分隔  ')
    vision = os.getenv('ZHIXING_AI_VISION') or input('读图模型 ID，不支持读图请留空  ').strip()
    key = os.getenv('ZHIXING_AI_KEY') or getpass.getpass('服务商 API Key（隐藏输入，本机无密钥模型直接回车）  ').strip()
    token = secrets.token_urlsafe(32)
    tutor = Tutor(base, key, token, [m.strip() for m in models.split(',') if m.strip()], vision,
                  int(os.getenv('ZHIXING_AI_DAILY', '40')), int(os.getenv('ZHIXING_AI_OUTPUT', '3000')))
    with ExitStack() as stack:
        origin = args.origin
        if args.with_site:
            sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
            from server import Handler, PreviewServer, ROOT
            site = stack.enter_context(PreviewServer(('127.0.0.1', 4188), partial(Handler, directory=str(ROOT / '_site'))))
            origin = f'http://127.0.0.1:{site.server_port}'
            threading.Thread(target=site.serve_forever, daemon=True).start()
            stack.callback(site.shutdown)
        app = ProgressAPI(Path(__file__).parent / 'personal-ai.sqlite3', [origin], tutor)
        server = stack.enter_context(make_server('127.0.0.1', args.port, app))
        print('允许的网站', origin)
        print('在「问 AI → 连接」中填写以下两项，访问码请勿转发。')
        print('服务地址', f'http://127.0.0.1:{server.server_port}')
        print('临时访问码', token, flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
