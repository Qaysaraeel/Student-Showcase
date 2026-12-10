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
t "other siswa write skillProfile (403)" skillProfiles/siswa_muhammad_rizky careerTarget "$S2" x
t "siswa write own skillProfile (200)" skillProfiles/siswa_muhammad_rizky careerTarget "$S" "AI Engineer"
t "siswa write own skillProfile with other uid field (403)" skillProfiles/siswa_muhammad_rizky uid "$S" siswa_ahmad_fauzi
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$SP?updateMask.fieldPaths=evil&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"evil":{"stringValue":"x"}}}'); echo "siswa add unknown field to skillProfile (403) -> $code"
t "siswa set invalid skillProfile status (403)" skillProfiles/siswa_muhammad_rizky status "$S" hacked
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$SP?updateMask.fieldPaths=history&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"history":{"arrayValue":{"values":[{"mapValue":{"fields":{"completedAt":{"stringValue":"x"}}}}]}}}}'); echo "siswa append history (200) -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -X PATCH "$SP?updateMask.fieldPaths=history&currentDocument.exists=true" -H 'Content-Type: application/json' -H "Authorization: Bearer $S" -d '{"fields":{"history":{"arrayValue":{}}}}'); echo "siswa wipe history (403) -> $code"
