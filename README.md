# my-tools — 연결된 도구 창

Claude Code 에 지금 연결된 **MCP 서버**(서버별 도구 개수)와 **직접 추가한 스킬**(한 줄 설명)을 채팅 옆 창에 보여 주는 플러그인입니다.
목록은 손으로 적은 것이 아니라 Claude 가 실제로 불러온 상태를 읽어서 만들기 때문에, 도구를 새로 추가하면 "새로고침" 버튼만 누르면 됩니다.
Claude 앱에 원래 들어 있는 연결은 아래쪽에 흐리게 따로 표시합니다.

## 설치

터미널의 Claude Code 프롬프트에서:

```
/plugin install my-tools --marketplace Duto-ch/claude-my-tools
```

셸에서:

```bash
claude plugin install my-tools --marketplace Duto-ch/claude-my-tools
```

데스크톱 앱(`/plugin` 이 안 되는 곳): 입력창 옆 + → Plugins → Add marketplace 에 `Duto-ch/claude-my-tools` → Add plugin.

처음 설치할 때 `Add marketplace?` 에 `y`, 범위는 user 를 고르면 모든 세션에서 켜집니다.

## 사용

세션이 시작되면 창이 자동으로 열립니다. 닫았다면 `/my-tools` 로 다시 엽니다.

## 라이선스

MIT

---

# orange-bubble — 내 말풍선 주황색

내가 입력한 메시지만 주황색 둥근 말풍선(진한 갈색 글자)으로 그립니다. Claude 답변·다른 세션 메시지·작업 알림은 그대로입니다. 데스크톱·모바일 앱에서 보입니다.

```
/plugin install orange-bubble --marketplace Duto-ch/claude-my-tools
```

셸에서:

```bash
claude plugin install orange-bubble --marketplace Duto-ch/claude-my-tools
```
