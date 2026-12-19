"""Regressions based on the prakan_ao_thai style, score and review failures."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest
import wave
import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'assets/studio'))
import production
import quality
import score


def line():
    return dict(id='d1',speaker='fah',voice='female',speed=.94,text='Open [cut] the valve',
                acting=dict(adapter='makham',intention='Convince the pilot to act now',emotion='Worried but finding hope in a new solution',
                            delivery='Start softly then emphasize the last command',intensity=.6,emphasis=['valve']))


class ProductionTests(unittest.TestCase):
    def test_prakan_fixture_if_present(self):
        root=Path('E:/ai_story/prakan_ao_thai')
        if not root.is_dir():self.skipTest('Local regression project not present')
        j=json.loads((root/'story.json').read_text(encoding='utf-8-sig'))
        cast=json.loads((root/'cast.json').read_text(encoding='utf-8-sig'))
        brief=json.loads((root/'brief.json').read_text(encoding='utf-8-sig'))
        with self.assertRaisesRegex(ValueError,'Unregistered actor'):
            production.validate_registry(j,brief,cast)
        with self.assertRaisesRegex(ValueError,'missing acting'):
            production.validate_acting(j['dialogue'][0])
        with self.assertRaisesRegex(ValueError,'musicIntent'):
            production.validate_score(j)
        rows=json.loads((root/'review.json').read_text(encoding='utf-8-sig'))
        with self.assertRaisesRegex(ValueError,'near-duplicate'):
            quality.validate_notes(rows,j['shots'])

    def test_character_identity(self):
        def check(ids,cast,brief=None):
            production.validate_registry(dict(title='Fresh',shots=[dict(actors=[dict(kind=k) for k in ids])]),brief or {},cast)
        a=dict(rig='bob',hair='#112233',skin='#ffeedd',coat='#336677',trim='#abcdef',
               profile=[1,8,19,14,2],panel=[19,3,4,12,18],part='left',jaw='round',back='bun',
               roleDesign='A tied bun keeps her hair clear of the microscope')
        check(['dao'],{'dao':a})
        with self.assertRaisesRegex(ValueError,'stock'):check(['boy'],{})
        with self.assertRaisesRegex(ValueError,'stock'):check(['mai'],{'mai':a})
        with self.assertRaisesRegex(ValueError,'Study'):check(['mai'],{'mai':a},{'study':True})
        with self.assertRaisesRegex(ValueError,'roleDesign'):check(['dao'],{'dao':dict(rig='bob')})
        with self.assertRaisesRegex(ValueError,'profile'):check(['dao','nok'],{'dao':a,'nok':dict(a,coat='#556677')})
        with self.assertRaisesRegex(ValueError,'panel'):check(['dao','nok'],{'dao':a,'nok':dict(a,profile=[20,4,1,2,12])})
        check(['boy'],{},{'returningCast':{'boy':'User requested the original child for this sequel'}})

    def test_study_geometry(self):
        import runpy
        demo=runpy.run_path(str(Path(__file__).resolve().parents[1]/'references/examples/draw_cast.py'))
        job=dict(shots=[dict(actors=[dict(kind='renamed')])])
        for key in ('student','teacher'):
            actor=dict(demo[key],coat='#5588aa')
            with self.assertRaisesRegex(ValueError,'study character'):
                production.validate_registry(job,{},dict(renamed=actor))
            actor.update(profile=[15,2,4,21,8],panel=[0,18,5,15,19],back='flow')
            production.validate_registry(job,{},dict(renamed=actor))

    def test_actual_cast_required(self):
        with self.assertRaisesRegex(ValueError,'Unregistered actor'):
            production.validate_registry(dict(shots=[dict(actors=[dict(kind='fah')])]),{}, {'mai':{}})

    def test_custom_style_requires_user_request(self):
        with self.assertRaises(ValueError):production.validate_registry(dict(shots=[]),dict(visualStyle='custom'),{})

    def test_short_explicit_style_request(self):
        production.validate_registry(dict(shots=[]),dict(visualStyle='custom',styleRequest='anime'),{})

    def test_acting_survives_marker_removal(self):
        d=line()
        request=production.request(d)
        self.assertEqual(request['text'],'Open the valve')
        self.assertIn('last command',request['acting']['delivery'])
        original=production.request_hash(d)
        d['text']='Open [other] the valve'
        self.assertEqual(original,production.request_hash(d))
        d['acting']['intensity']=.9
        self.assertNotEqual(original,production.request_hash(d))

    def test_imported_take_stales_when_acting_changes(self):
        d=line();d.update(voice='none');d['acting'].update(adapter='external',provider='recorded',model='test',voiceId='fah',settings={})
        with tempfile.TemporaryDirectory() as folder:
            d['wav']=str(Path(folder)/'take.wav')
            with wave.open(d['wav'],'wb') as f:
                f.setparams((1,2,24000,0,'NONE','NONE'));f.writeframes(b'\0\0'*24000)
            meta=dict(request=production.request_hash(d),audio=production.hashfile(d['wav']))
            Path(d['wav']+'.json').write_text(json.dumps(meta))
            production.validate_voice(d)
            d['acting']['delivery']='Raise the voice urgently while calling the pilot'
            with self.assertRaisesRegex(ValueError,'acting changed'):production.validate_voice(d)

    def test_scoring_and_stems(self):
        cue=dict(id='climax',start=0,end=240,purpose='Build tension until the pilot makes a decision',mood='action',bpm=120,
                 gainDb=-20,intensity=.2,endIntensity=.9,notes=[110,130.81,164.81],hits=[120])
        job=dict(frames=240,plan=dict(musicIntent='score'),score=[cue])
        production.validate_score(job)
        sound=score.render(job['score'],job['frames'])
        self.assertEqual(sound.shape,(96000,2))
        self.assertTrue(-21<score.metrics(sound)['rmsDb']<-19)
        changed=copy.deepcopy(cue);changed['mood']='tender'
        self.assertGreater(np.mean(abs(sound-score.render([changed],240))),.01)
        with tempfile.TemporaryDirectory() as folder:
            dest=Path(folder)/'music.wav';score.write_wav(dest,sound)
            with wave.open(str(dest)) as f:self.assertEqual((f.getnframes(),f.getnchannels()),(96000,2))

    def test_no_shots_voice_lock_is_valid(self):
        import direction
        issues=[]
        direction.pacing(dict(frames=600,dialogue=[line()],shots=[]),[dict(start=10,end=50)],[0]*10+[1]*40+[0]*550,lambda *v:issues.append(v))
        self.assertTrue(issues)

    def test_score_needs_real_plan(self):
        with self.assertRaisesRegex(ValueError,'musicIntent'):production.validate_score(dict(plan={}))

    def test_template_review_with_changed_codes_is_rejected(self):
        rows=[]
        for i,code in enumerate(['กบ','เสือ','แรด']):
            row=dict(landmarks='fruit stall',warnings=[],samples=[],resolution='')
            for field in quality.FIELDS:
                row[field]=f'ตรวจจากภาพจริงแล้ววัสดุและองค์ประกอบของช่อง {field} อยู่ในตำแหน่งเหมาะสม รหัส{code}'
            rows.append(row)
        with self.assertRaisesRegex(ValueError,'near-duplicate'):
            quality.validate_notes(rows,[dict(beat=f'event {i}') for i in range(3)])


if __name__=='__main__':unittest.main()
