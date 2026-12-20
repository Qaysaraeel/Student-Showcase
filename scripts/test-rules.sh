#!/bin/bash
# Firestore rules checks against the local emulators (run via `npm run test:rules`). Expected code in each label.
DB=$(python3 -c "import json;print(json.load(open('firebase-applet-config.json'))['firestoreDatabaseId'])"); FS="http://${FIRESTORE_EMULATOR_HOST:-127.0.0.1:8080}/v1/projects/demo-showcase-skomda/databases/$DB/documents"
tok(){ curl -s "http://${FIREBASE_AUTH_EMULATOR_HOST:-127.0.0.1:9099}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake" -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"skomda-dev-123\",\"returnSecureToken\":true}" | python3 -c "import json,sys;print(json.load(sys.stdin)['idToken'])"; }
S=$(tok rizky.syahputra@smktelkom-sda.sch.id); G=$(tok bambang.s@smktelkom-sda.sch.id) # guru DTP Software Developer
K=$(tok ratna.k@smktelkom-sda.sch.id) # guru kesiswaan
t(){ local h=(); [ -n "$4" ] && h=(-H "Authorization: Bearer $4"); code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$FS/$2?updateMask.fieldPaths=$3&currentDocument.exists=true" -H 'Content-Type: application/json' "${h[@]}" -d "{\"fields\":{\"$3\":{\"stringValue\":\"$5\"}}}"); echo "$1 -> $code"; }
P=proj_proctoring_exam_ai # owned by sample student Rizky
t "siswa edit own title (200)" projects/$P title "$S" "Judul Baru"
t "siswa approve own project (403)" projects/$P status "$S" approved
t "siswa edit others project (403)" projects/proj_smart_home title "$S" x
t "anon edit project (403)" projects/$P title "" x
t "siswa set own role admin (403)" users/siswa_muhammad_rizky role "$S" admin
t "siswa edit own bio (200)" users/siswa_muhammad_rizky bio "$S" halo
t "siswa approve own achievement (403)" achievements/ach_sample_osis status "$S" approved
t "siswa resubmit achievement (200)" achievements/ach_sample_osis status "$S" in_review
t "siswa set verifiedBy (403)" achievements/ach_sample_osis verifiedBy "$S" Saya
t "guru DTP approve own-DTP project (200)" projects/proj_quri status "$G" approved
t "guru DTP approve other-DTP project (403)" projects/$P status "$G" approved
t "guru DTP edit title of own-DTP project (403)" projects/proj_quri title "$G" x
t "guru DTP approve achievement (403)" achievements/ach_sample_osis status "$G" approved
t "guru kesiswaan approve achievement (200)" achievements/ach_sample_osis status "$K" approved
t "guru kesiswaan approve project (403)" projects/proj_quri status "$K" approved
t "guru kesiswaan set achievement authorId (403)" achievements/ach_sample_osis authorId "$K" x
# self-registration: new auth account tries to create its own profile
N=$(curl -s "http://${FIREBASE_AUTH_EMULATOR_HOST:-127.0.0.1:9099}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake" -H 'Content-Type: application/json' -d "{\"email\":\"asing$RANDOM@contoh.com\",\"password\":\"rahasia123\",\"returnSecureToken\":true}")
NT=$(echo "$N" | python3 -c "import json,sys;print(json.load(sys.stdin)['idToken'])"); NU=$(echo "$N" | python3 -c "import json,sys;print(json.load(sys.stdin)['localId'])")
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$FS/users/$NU" -H 'Content-Type: application/json' -H "Authorization: Bearer $NT" -d '{"fields":{"role":{"stringValue":"siswa"},"email":{"stringValue":"x"}}}'); echo "self-register profile (403) -> $code"
t "siswa change own major (403)" users/siswa_muhammad_rizky major "$S" TJAT
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$FS/users/siswa_muhammad_rizky?updateMask.fieldPaths=mustChangePassword&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"mustChangePassword":{"booleanValue":true}}}'); echo "siswa set mustChangePassword true (403) -> $code"
# skillProfiles: private to the owner (and admin)
SP="$FS/skillProfiles/siswa_muhammad_rizky"; S2=$(tok ahmad.fauzi@smktelkom-sda.sch.id)
g(){ local h=(); [ -n "$3" ] && h=(-H "Authorization: Bearer $3"); echo "$1 -> $(curl -s -o /dev/null -w '%{http_code}' "$2" "${h[@]}")"; }
g "siswa read own skillProfile (200)" "$SP" "$S"
g "anon read skillProfile (403)" "$SP" ""
g "guru read skillProfile (403)" "$SP" "$G"
H=$(tok hubin.demo@smktelkom-sda.sch.id) # guru Hubin
g "hubin read skillProfile (200)" "$SP" "$H"
t "other siswa write skillProfile (403)" skillProfiles/siswa_muhammad_rizky careerTarget "$S2" x
t "siswa write own skillProfile (200)" skillProfiles/siswa_muhammad_rizky careerTarget "$S" "AI Engineer"
t "siswa write own skillProfile with other uid field (403)" skillProfiles/siswa_muhammad_rizky uid "$S" siswa_ahmad_fauzi
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$SP?updateMask.fieldPaths=evil&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"evil":{"stringValue":"x"}}}'); echo "siswa add unknown field to skillProfile (403) -> $code"
t "siswa set invalid skillProfile status (403)" skillProfiles/siswa_muhammad_rizky status "$S" hacked
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$SP?updateMask.fieldPaths=history&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"history":{"arrayValue":{"values":[{"mapValue":{"fields":{"completedAt":{"stringValue":"x"}}}}]}}}}'); echo "siswa append history (200) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$SP?updateMask.fieldPaths=history&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"history":{"arrayValue":{}}}}'); echo "siswa wipe history (403) -> $code"
# agentProposals: Kiki's project plans, private; the student may only tick progress / status and delete
AP="agentProposals/ap_sample_rizky_plan"
g "siswa read own plan (200)" "$FS/$AP" "$S"
g "other siswa read plan (403)" "$FS/$AP" "$S2"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$FS/$AP?updateMask.fieldPaths=progress&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"progress":{"mapValue":{"fields":{"riset-1":{"booleanValue":true}}}}}}'); echo "siswa tick own plan task (200) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$FS/$AP?updateMask.fieldPaths=progress&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S2" -d '{"fields":{"progress":{"mapValue":{}}}}'); echo "other siswa tick plan (403) -> $code"
t "siswa set plan status done (200)" $AP status "$S" done
t "siswa set plan status pending (403)" $AP status "$S" pending
t "siswa change plan payload (403)" $AP payload "$S" x
t "siswa change plan kind (403)" $AP kind "$S" x
plan(){ python3 -c "
import json,sys
ms=[{'mapValue':{'fields':{'key':{'stringValue':k}}}} for k in ['riset','rancang','bangun','pamerkan'][:int(sys.argv[2])]]
print(json.dumps({'fields':{'uid':{'stringValue':sys.argv[1]},'kind':{'stringValue':'projectPlan'},'status':{'stringValue':'active'},'steps':{'arrayValue':{}},'createdAt':{'stringValue':'2026-12-11'},'progress':{'mapValue':{}},'payload':{'mapValue':{'fields':{'milestones':{'arrayValue':{'values':ms}}}}}}}))" "$1" "$2"; }
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$FS/agentProposals" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d "$(plan siswa_muhammad_rizky 4)"); echo "siswa create own plan (200) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$FS/agentProposals" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d "$(plan siswa_muhammad_rizky 3)"); echo "siswa create plan with 3 milestones (403) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST "$FS/agentProposals" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d "$(plan siswa_ahmad_fauzi 4)"); echo "siswa create plan for another uid (403) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$FS/$AP" -H "Authorization: Bearer $S2"); echo "other siswa delete plan (403) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$FS/$AP" -H "Authorization: Bearer $S"); echo "siswa delete own plan (200) -> $code"
t "siswa set own agentAvatar (200)" users/siswa_muhammad_rizky agentAvatar "$S" x
BR="$FS/agentBriefs/siswa_muhammad_rizky"
brief(){ python3 -c "import json,sys;print(json.dumps({'fields':{'uid':{'stringValue':'siswa_muhammad_rizky'},'text':{'stringValue':'x'*int(sys.argv[1])},'updatedAt':{'stringValue':'2026-12-11'}}}))" "$1"; }
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$BR" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d "$(brief 2000)"); echo "siswa write own brief (200) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$BR" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d "$(brief 2001)"); echo "siswa write brief 2001 chars (403) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' "$BR" -H "Authorization: Bearer $G"); echo "guru read siswa brief (403) -> $code"
# PKL: Hubin writes placements; a student reads only their own
PL="pklPlacements/siswa_anisa_rahma"; A=$(tok anisa.rahma@smktelkom-sda.sch.id)
g "siswa read own placement (200)" "$FS/$PL" "$A"
g "other siswa read placement (403)" "$FS/$PL" "$S"
g "guru DTP read placement (403)" "$FS/$PL" "$G"
t "siswa edit own placement (403)" $PL notes "$A" x
t "guru DTP edit placement (403)" $PL notes "$G" x
t "hubin edit placement notes (200)" $PL notes "$H" "Sudah wawancara"
t "hubin set invalid path (403)" $PL path "$H" lainnya
t "hubin set other uid (403)" $PL uid "$H" siswa_ahmad_fauzi
t "siswa edit place (403)" pklPlaces/place_telkom_sda name "$S" x
t "hubin edit place (200)" pklPlaces/place_telkom_sda address "$H" "Jl. Pahlawan"
g "siswa read place (200)" "$FS/pklPlaces/place_telkom_sda" "$S"
