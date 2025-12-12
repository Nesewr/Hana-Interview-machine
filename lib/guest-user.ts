import { prisma } from './prisma'

const GUEST_USER_EMAIL = 'guest@local.user'

// 게스트 유저 자동 생성/조회
export async function getOrCreateGuestUser() {
  let user = await prisma.user.findUnique({
    where: { email: GUEST_USER_EMAIL },
  })

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: GUEST_USER_EMAIL,
        password: 'not-used',
        name: '게스트 사용자',
        school: '하나고등학교',
      },
    })
  }

  return user
}

