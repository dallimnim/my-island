# 마이 코지월드 (My Cozy World)

아이가 직접 목표를 정하고 매일 체크하면서 섬을 꾸미는 웹앱입니다.

- `index.html`을 열면 실행됩니다.
- 로그인을 켜려면 `config.js`에 Firebase 웹 앱의 apiKey와 projectId를 적고, `firestore.rules`의 내용을 Firestore 규칙에 붙여 넣습니다.
- 아이템은 `items.js`에 추가합니다. 앉거나 탈 수 있는 물건은 같은 파일의 `USE`에 적습니다.
- 부모님·선생님은 관리자 페이지에서 아이 아이디를 만들고, 하루 목표 개수와 코인을 정하고, 아이의 섬을 둘러보고, 편지함으로 공지와 추가 챌린지를 보낼 수 있습니다.
- `firestore.rules`가 바뀌면 Firebase 콘솔에서 다시 게시해야 합니다.
