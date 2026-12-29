# 6B 개인용 배포와 D01 접근 검증

기존 Vercel `kpop-diary` 프로젝트에 최신 로컬 작업본을 미리보기와 운영으로 배포했다. 두 배포 모두 `Ready`이고 운영 도메인이 새 운영 배포에 연결된 것을 확인했다. 배포 전에 Vercel Authentication을 `All Deployments`로 설정했다. [Vercel 배포 보호 문서](https://vercel.com/docs/deployment-protection)


| D01 확인 항목 | 결과 |
| --- | --- |
| 운영·미리보기 보호 범위 | `All Deployments` 확인 |
| 접근 권한 구성 | Vercel 팀 구성원은 소유자 1명. 추가 프로젝트 멤버, 도메인 예외, 프로젝트 응답에 표시되는 보호 우회 항목은 없었음 |
| 로그아웃 상태 | 운영 도메인, 운영 별칭, 생성된 운영 URL, 미리보기 URL에서 `/`, `/icon.svg`, `/icon-light-32x32.png` 요청 12건이 모두 HTTP 302로 Vercel 인증 서비스에 이동 |
| 소유자 로그인 상태 | 실제 브라우저에서 운영·미리보기 앱과 정적 파일 접근 확인 대기 |
| 권한 없는 Vercel 계정 | 별도 로그인 세션에서 접근 차단 확인 대기 |

이 작업 폴더에 Git 메타데이터가 없어 Vercel CLI로 로컬 작업본을 직접 배포했다. 운영 및 미리보기의 접속 경로는 개인용 검수에서 관리한다.
