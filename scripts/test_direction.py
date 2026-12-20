"""Regression tests for editorial checks. No media models or project edits required."""
import unittest
from diagnose import analyze
from quality import validate_direction, FIELDS


def shot(start=0, length=600, set='dock', **kw):
    return dict(set=set,beat='Turn toward the radio',start=start,frames=length,
                camera=[480,270,1],actors=[],**kw)


def check(shots,cues=(),levels=None,cast=None):
    return analyze(dict(aspect='16:9',frames=sum(s['frames'] for s in shots),
                        shots=shots,dialogue=list(cues)),cast or {},cues,levels)


class DirectionTests(unittest.TestCase):
    def test_silent_film(self):
        self.assertEqual(check([shot()])['blocks'],0)

    def test_rhythm(self):
        shots=[shot(i*180,180) for i in range(6)]
        cues=[dict(start=i*180+30,end=i*180+90) for i in range(6)]
        report=check(shots,cues,([0]*30+[1]*60+[0]*90)*6)
        self.assertEqual(report['stats']['gapsWithCut'],5)
        self.assertIn('padded-dialogue',[v['code'] for v in report['issues']])

    def test_gap_inside_recording(self):
        s=shot()
        levels=[1]*90+[0]*420+[1]*90
        cues=[dict(start=0,end=600)]
        self.assertEqual(check([s],cues,levels)['blocks'],1)
        s['pauseReason']='The boat rolls over and the rescue rope snaps'
        self.assertEqual(check([s],cues,levels)['blocks'],1)
        s['inspect']=[4]
        report=check([s],cues,levels)
        self.assertEqual(report['blocks'],0)
        self.assertEqual(report['issues'][0]['level'],'REVIEW')

    def test_cross_cut_and_subtitle_pages(self):
        cues=[dict(start=0,end=30,lineStart=0,lineEnd=150),
              dict(start=30,end=150,lineStart=0,lineEnd=150),dict(start=120,end=240)]
        report=check([shot(0,90),shot(90,150)],cues,[1]*240)
        self.assertEqual(report['blocks'],0)
        self.assertEqual(report['stats']['cutsDuringSpeech'],1)
        self.assertEqual(report['stats']['gaps'],0)

    def test_dead_tide_closeup(self):
        s=shot()
        s.update(camera=[638,261,1.5,662,252,1.64],actors=[dict(kind='rin',at=[640,426,1.48],flip=True)])
        self.assertEqual(check([s],cast={'rin':{'rig':'human'}})['blocks'],1)
        s.update(camera=[600,245,1.12],actors=[dict(kind='rin',at=[640,426,1.20])])
        self.assertEqual(check([s],cast={'rin':{'rig':'human'}})['blocks'],0)

    def test_edge_crop_during_move(self):
        s=shot()
        s.update(camera=[480,270,1,480,290,2],actors=[dict(kind='hero',at=[480,390,1])])
        result=check([s],cast={'hero':{'rig':'human'}})
        self.assertEqual(result['blocks'],1)
        self.assertGreater(result['issues'][0]['frame'],0)

    def test_cannot_delete_or_leave_review_empty(self):
        report={'issues':[dict(code='caption-risk',frame=60,shot=0)]}
        row=dict(dict.fromkeys(FIELDS,''),beat='walk',warnings=[],resolution='',direction=[])
        with self.assertRaises(ValueError):validate_direction([row],report)
        row['direction']=[dict(code='caption-risk',frame=60,finding='')]
        with self.assertRaises(ValueError):validate_direction([row],report)

    def test_scene_variety_flags_single_room_stage_play(self):
        # 60s talking in one room (6 x 600f) triggers both single-set-stretch and low-scene-variety
        shots=[shot(i*600,600,set='kitchen') for i in range(6)]
        report=check(shots)
        codes=[v['code'] for v in report['issues']]
        self.assertEqual(report['blocks'],0)
        self.assertIn('single-set-stretch',codes)
        self.assertIn('low-scene-variety',codes)
        self.assertEqual(report['stats']['sceneVariety']['uniqueSets'],1)

    def test_scene_variety_passes_with_flashback_and_locations(self):
        # 60s across 3 distinct sets + a flashback grade has zero scene-variety warnings
        plan=[('alley',None),('shop',None),('shop','flashback'),('street',None),('shop',None),('rooftop',None)]
        shots=[shot(i*600,600,set=loc,**({'grade':g} if g else {})) for i,(loc,g) in enumerate(plan)]
        report=check(shots)
        codes=[v['code'] for v in report['issues']]
        self.assertNotIn('single-set-stretch',codes)
        self.assertNotIn('low-scene-variety',codes)
        self.assertEqual(report['stats']['sceneVariety']['uniqueSpaces'],5)
        self.assertEqual(report['stats']['sceneVariety']['gradedShots'],1)

if __name__=='__main__':
    unittest.main()
