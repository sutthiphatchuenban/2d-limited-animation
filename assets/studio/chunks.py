import subprocess as sp,sys,json
total=json.load(open('story.json',encoding='utf8'))['frames']
def send(pipe,start=0):
    for first in range(start,total,240):
        last=min(total,first+240)
        sp.run(['node','art.js','stream',str(first),str(last)],stdout=pipe,check=True)
        print(last,file=sys.stderr,flush=True)
if __name__=='__main__':send(sys.stdout.buffer)
