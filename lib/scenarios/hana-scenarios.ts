export interface InterviewScenario {
  id: string;
  name: string;
  description: string;
  mode: 'gentle' | 'normal' | 'aggressive';
  style: '1번방' | '2번방' | '랜덤';
  focus: '자소서중심' | '생기부중심' | '균형';
  characteristics: string[];
}

export const HANA_SCENARIOS: InterviewScenario[] = [
  {
    id: 'room1-2024',
    name: '1번방 스타일 (작년 기출)',
    description: '20개 질문, 자소서+생기부 랜덤, 꼬리질문 폭발',
    mode: 'aggressive',
    style: '1번방',
    focus: '균형',
    characteristics: [
      '자소서와 생기부를 랜덤하게 섞어 질문',
      '자발성 추궁 빈번',
      '본질문 1개 → 꼬리질문 3-4개',
      '객관적 근거 요구 (통계, 자료 출처)'
    ]
  },
  {
    id: 'room2-2024',
    name: '2번방 스타일 (작년 기출)',
    description: '생기부 집중, 깊은 꼬리질문, 독서 심화',
    mode: 'aggressive',
    style: '2번방',
    focus: '생기부중심',
    characteristics: [
      '거의 모든 질문이 생기부에서',
      '독서 질문 비중 높음',
      '개념 확장 질문 (시민불복종 → 저항권)',
      '생기부 코멘트 이유 추궁'
    ]
  },
  {
    id: 'normal-balanced',
    name: '균형 잡힌 실전 모드',
    description: '자소서와 생기부 균형, 적절한 압박',
    mode: 'normal',
    style: '랜덤',
    focus: '균형',
    characteristics: [
      '자소서 50% + 생기부 50%',
      '꼬리질문 2-3단계',
      '다양한 질문 유형 경험',
      '실전 수준의 압박감'
    ]
  },
  {
    id: 'gentle-practice',
    name: '연습 모드 (편안한 분위기)',
    description: '꼬리질문 적음, 두괄식 연습 집중',
    mode: 'gentle',
    style: '랜덤',
    focus: '균형',
    characteristics: [
      '두괄식 답변 연습에 집중',
      '공격적이지 않은 분위기',
      '충분한 답변 시간 제공',
      '실시간 코칭 활용 권장'
    ]
  },
  {
    id: 'jaso-focus',
    name: '자소서 집중 모드',
    description: '자소서 깊이 파고들기',
    mode: 'normal',
    style: '랜덤',
    focus: '자소서중심',
    characteristics: [
      '자소서 70% + 생기부 30%',
      '자발성, 동기 집중 질문',
      '진로 관련 심층 질문',
      '경험의 깊이 테스트'
    ]
  }
];

