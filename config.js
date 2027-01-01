/* Firebase 프로젝트의 웹 앱 설정에서 두 값을 옮겨 적으면 로그인이 켜집니다.
   비워 두면 로그인 없이 태블릿 안에만 저장합니다.
   두 값은 공개되어도 되는 값입니다. 기록은 firestore.rules가 지킵니다. */
const CLOUD_CONFIG={apiKey:'AIzaSyAxBfpCv5fUkCqYMTIbH5baPdB4BRUZoh8',projectId:'my-island-96c5a'};
/* 사이트 주인의 계정 번호. 이 계정의 관리자 페이지에만 가입자 수가 보입니다. firestore.rules의 siteOwner와 같아야 합니다.
   번호만으로는 로그인할 수 없습니다. */
const SITE_OWNER='moNAzSXlWKhwVg3bAk0MuG62aYs2';
