import unittest,sys,copy,tempfile,os
from pathlib import Path
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'assets/studio'))
import camera,direction

class Camera(unittest.TestCase):
    def setUp(self):
        self.cast={'red':dict(rig='human'),'blue':dict(rig='human')}
        self.s=dict(start=0,frames=100,set='lab',camera=[480,270,1.2],
                    actors=[dict(kind='red',at=[320,420,1]),dict(kind='blue',at=[640,420,1])])
    def codes(self,shots):
        issues=[]
        camera.analyze(dict(shots=shots),self.cast,direction.HEADS,lambda level,i,code,*_:issues.append((level,code)))
        return issues
    def test_jitter_and_reorder(self):
        t=copy.deepcopy(self.s)
        t['actors'].reverse()
        t.update(camera=[485,276,1.23],shotSize='CU',cut='jump')
        self.assertIn(('BLOCK','same-composition'),self.codes([self.s,t,self.s]))
    def test_real_reverse(self):
        t=copy.deepcopy(self.s)
        t['actors'][1].update(view='rear',at=[650,500,1.4])
        t['angle']='ots'
        self.assertFalse(any(k=='BLOCK' for k,_ in self.codes([self.s,t,self.s])))
    def test_fake_angles(self):
        for a in ('ots','side','rear','tracking'):
            self.assertTrue(any(k=='BLOCK' for k,_ in self.codes([dict(self.s,angle=a)])))
    def test_lateral_body_keeps_three_quarter_face(self):
        self.s['actors'][0]['view']='threeQuarter'
        lateral=copy.deepcopy(self.s)
        lateral['actors'][0]['view']='side'
        lateral['angle']='side'
        self.assertIn(('BLOCK','same-composition'),self.codes([self.s,lateral,self.s]))
        self.assertNotIn(('BLOCK','false-view'),self.codes([lateral]))
    def test_gaze(self):
        self.s['actors'][1]['lookAt']='red'
        self.assertIn(('BLOCK','eyeline'),self.codes([self.s]))
    def test_contact(self):
        self.s['contacts']=[dict(by='red',target='key')]
        self.assertIn(('BLOCK','missing-contact'),self.codes([self.s]))
    def test_occlusion(self):
        self.s['actors'][1]['at']=[322,420,1]
        self.assertIn(('BLOCK','hidden-face'),self.codes([self.s]))
    def test_renamed_cast(self):
        t=copy.deepcopy(self.s)
        t['actors'][0]['kind']='other'
        self.assertIn(('REVIEW','layout-repeat'),self.codes([self.s,t,self.s]))
    def test_pixels(self):
        with tempfile.TemporaryDirectory() as d:
            old=os.getcwd()
            try:
                os.chdir(d)
                Path('proof').mkdir()
                for i in range(3):Image.new('RGB',(270,480),'red').save(f'proof/{i}-1.png')
                rows=[dict(shot=i,angle='eye') for i in range(3)]
                self.assertEqual(camera.proof(rows,True),[dict(shot=2,similar=[0,1])])
                self.assertTrue(Path('proof/camera-contact-sheet.jpg').is_file())
            finally:os.chdir(old)

if __name__=='__main__':unittest.main()
