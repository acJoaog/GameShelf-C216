const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  // Platforms
  const [pc, ps5, switch_, xbox] = await Promise.all([
    prisma.platform.upsert({ where: { name: 'PC' },      update: {}, create: { name: 'PC' } }),
    prisma.platform.upsert({ where: { name: 'PS5' },     update: {}, create: { name: 'PS5' } }),
    prisma.platform.upsert({ where: { name: 'Switch' },  update: {}, create: { name: 'Switch' } }),
    prisma.platform.upsert({ where: { name: 'Xbox' },    update: {}, create: { name: 'Xbox' } }),
  ])

  // Genres
  const [rpg, action, puzzle, platformer, strategy] = await Promise.all([
    prisma.genre.upsert({ where: { name: 'RPG' },       update: {}, create: { name: 'RPG' } }),
    prisma.genre.upsert({ where: { name: 'Action' },    update: {}, create: { name: 'Action' } }),
    prisma.genre.upsert({ where: { name: 'Puzzle' },    update: {}, create: { name: 'Puzzle' } }),
    prisma.genre.upsert({ where: { name: 'Platformer' },update: {}, create: { name: 'Platformer' } }),
    prisma.genre.upsert({ where: { name: 'Strategy' },  update: {}, create: { name: 'Strategy' } }),
  ])

  // Games
  const games = [
    {
      title: 'Elden Ring',
      description: 'RPG de mundo aberto sombrio com combate desafiador.',
      year: 2022,
      coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
      status: 'COMPLETED',
      rating: 10,
      hoursPlayed: 120,
      platformId: pc.id,
      genres: [rpg.id, action.id],
    },
    {
      title: 'The Legend of Zelda: Tears of the Kingdom',
      description: 'Aventura em mundo aberto com mecânicas de construção.',
      year: 2023,
      coverUrl: 'https://assets.nintendo.com/image/upload/ar_16:9,c_lpad,w_1240/b_white/f_auto/q_auto/ncom/software/switch/70010000063714/ac9dae2c3458a95b1db430f32f30f616fe09ccf9bcf0e9ade327dd0d27a5e83d',
      status: 'COMPLETED',
      rating: 9,
      hoursPlayed: 80,
      platformId: switch_.id,
      genres: [action.id, puzzle.id],
    },
    {
      title: 'Baldur\'s Gate 3',
      description: 'RPG tático baseado em D&D com escolhas que importam.',
      year: 2023,
      coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg',
      status: 'PLAYING',
      rating: null,
      hoursPlayed: 45,
      platformId: pc.id,
      genres: [rpg.id, strategy.id],
    },
    {
      title: 'Celeste',
      description: 'Plataforma preciso com narrativa sobre saúde mental.',
      year: 2018,
      coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/504230/header.jpg',
      status: 'ABANDONED',
      rating: 7,
      hoursPlayed: 5,
      platformId: pc.id,
      genres: [platformer.id, puzzle.id],
    },
    {
      title: 'God of War Ragnarök',
      description: 'Conclusão épica da saga nórdica de Kratos e Atreus.',
      year: 2022,
      coverUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202207/1210/4xJ8XB3bi888QTLZYdl7Oi0s.png',
      status: 'WANT_TO_PLAY',
      rating: null,
      hoursPlayed: null,
      platformId: ps5.id,
      genres: [action.id, rpg.id],
    },
  ]

  for (const game of games) {
    const { genres: genreIds, ...data } = game

    const created = await prisma.game.upsert({
      where: { id: (await prisma.game.findFirst({ where: { title: data.title } }))?.id ?? 0 },
      update: data,
      create: data,
    })

    // limpa relações anteriores e recria
    await prisma.gameGenre.deleteMany({ where: { gameId: created.id } })
    await prisma.gameGenre.createMany({
      data: genreIds.map(genreId => ({ gameId: created.id, genreId })),
    })
  }

  console.log('Seed concluído.')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())