import unittest
from scripts.player_evidence import photo, history, qid, profile_evidence, photo_status

class EvidenceTest(unittest.TestCase):
    def test_photo(self):
        p=dict(photo_url="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Test.jpg/300px-Test.jpg",photo_page="https://commons.wikimedia.org/wiki/File:Test.jpg",photo_license="CC BY-SA 4.0",photo_author="Example")
        self.assertEqual(photo(p)["author"],"Example")
        self.assertEqual(photo_status(p),"accepted")
        self.assertEqual(photo_status({}),"missing_url")
        self.assertEqual(photo_status({**p,"photo_license":""}),"missing_license")
        self.assertEqual(photo_status({**p,"photo_page":"https://en.wikipedia.org/wiki/File:Test.jpg"}),"unsupported_file_page")
        for change in [dict(photo_license="Fair use"),dict(photo_author=""),dict(photo_page="https://en.wikipedia.org/wiki/File:Test.jpg"),dict(photo_url="https://upload.wikimedia.org.evil.example/wikipedia/commons/Test.jpg"),dict(photo_url="https://upload.wikimedia.org/wikipedia/en/Test.jpg")]:
            self.assertIsNone(photo({**p,**change}))
    def test_identity_and_history(self):
        self.assertEqual(qid("Q123"),"Q123")
        self.assertEqual(qid("name:club:name"),"")
        row=dict(player_qid="Q123",seq=1,club_name="Club",years_raw="2018–20",apps=0,goals=None)
        h=history([row,row,{**row,"seq":2,"club_name":"Club 2","apps":9},{**row,"seq":2,"club_name":"Conflict"},{**row,"player_qid":""}])
        self.assertEqual(h,{"Q123":[dict(name="Club",years="2018–20",apps=0,goals=None,loan=False)]})
        self.assertIsNone(profile_evidence({},[],[])["photo"])

if __name__=="__main__": unittest.main()
