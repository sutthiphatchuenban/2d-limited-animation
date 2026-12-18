"""Inspect an existing project's saved timeline without executing its code or writing to it."""
import argparse
import json
from collections import Counter
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'assets/studio'))
from direction import analyze
import production
import quality


def diagnose(project):
    def read(name):
        return json.loads((project/name).read_text(encoding='utf-8-sig'))
    job=read('story.json')
    if not job.get('shots') or not all('start' in s and 'frames' in s for s in job['shots']):
        raise ValueError('Use a resolved project after studio.py check or preview')
    levels=read('levels.json') if (project/'levels.json').is_file() else None
    cues=read('dialogue.json') if job.get('dialogue') else []
    cast=read('cast.json')
    report=analyze(job,cast,cues,levels)
    checks=[
        ('registry',lambda:production.validate_registry(job,read('brief.json'),cast)),
        ('score-contract',lambda:production.validate_score(job))]
    checks += [('acting-'+str(d.get('id')),lambda d=d:production.validate_acting(d)) for d in job.get('dialogue',[])]
    if (project/'review.json').is_file():
        checks.append(('review-template',lambda:quality.validate_notes(read('review.json'),job['shots'])))
    for code,check in checks:
        try:check()
        except (ValueError,KeyError) as e:
            report['issues'].append(dict(level='BLOCK',shot=0,code=code,frame=0,end=None,message=str(e)))
            report['blocks']+=1
    return report


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project',type=Path)
    parser.add_argument('--json',action='store_true')
    args=parser.parse_args()
    report=diagnose(args.project)
    if args.json:
        print(json.dumps(report,indent=2))
    else:
        print('Saved timeline only. This does not approve a render.')
        print({k:v for k,v in report['stats'].items() if not isinstance(v,list)})
        print(Counter((v['level'],v['code']) for v in report['issues']))
        for row in report['issues']:
            print(f"{row['level']} {row['code']} shot {row['shot']} at {row['frame']/60:.2f}s: {row['message']}")
    sys.exit(1 if report['blocks'] else 0)
