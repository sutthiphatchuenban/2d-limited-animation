import subprocess as sp, sys, json, os
total = json.load(open('story.json', encoding='utf-8-sig'))['frames']
def send(pipe, start=0):
    chunk = max(240, int(os.getenv('CHUNK_FRAMES', '2400')))
    env = os.environ.copy()
    if 'WORKERS' not in env:
        env['WORKERS'] = str(max(1, min(6, (os.cpu_count() or 2) - 1)))
    for first in range(start, total, chunk):
        last = min(total, first + chunk)
        sp.run(['node', 'art.js', 'stream', str(first), str(last)], stdout=pipe, env=env, check=True)
        print(last, file=sys.stderr, flush=True)
if __name__ == '__main__':
    send(sys.stdout.buffer)
