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
  const [rpg, action, puzzle, platformer, strategy, extraction, fighting] = await Promise.all([
    prisma.genre.upsert({ where: { name: 'RPG' },       update: {}, create: { name: 'RPG' } }),
    prisma.genre.upsert({ where: { name: 'Action' },    update: {}, create: { name: 'Action' } }),
    prisma.genre.upsert({ where: { name: 'Puzzle' },    update: {}, create: { name: 'Puzzle' } }),
    prisma.genre.upsert({ where: { name: 'Platformer' },update: {}, create: { name: 'Platformer' } }),
    prisma.genre.upsert({ where: { name: 'Strategy' },  update: {}, create: { name: 'Strategy' } }),
    prisma.genre.upsert({ where: { name: 'Extraction'}, update: {}, create: { name: 'Extraction' } }),
    prisma.genre.upsert({ where: { name: 'Fighting' },  update: {}, create: { name: 'Fighting' } }),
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
      title: 'ARC Raiders',
      description: 'Aventura multijogador de extração ambientada em uma Terra futurista e letal, arrasada por uma misteriosa ameaça mecanizada conhecida como ARC.',
      year: 2025,
      coverUrl: 'https://imgs.search.brave.com/fCjVuYmqDzZtDt-NbrXFS76WIeG9Qy9rx9Ub_2qgKTY/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjZy5jb20v/bWVkaWEvdHNfb3Jp/Zy8zNDc2MC53ZWJw',
      status: 'COMPLETED',
      rating: 10,
      hoursPlayed: 356,
      platformId: pc.id,
      genres: [action.id, extraction.id],
    },
    {
      title: 'Baldur\'s Gate 3',
      description: 'RPG tático baseado em D&D com escolhas que importam.',
      year: 2023,
      coverUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1086940/header.jpg',
      status: 'PLAYING',
      rating: null,
      hoursPlayed: 339,
      platformId: pc.id,
      genres: [rpg.id, strategy.id],
    },
    {
      title: 'Super Smash Bros.',
      description: 'Jogo de luta crossover exclusivo para Nintendo Switch, que reúne todos os lutadores da história da franquia e novos personagens de diversas empresas de jogos.',
      year: 2018,
      coverUrl: 'https://imgs.search.brave.com/7-e80Bq69HOPjclNWMVaCQeVRJ0GMfcLfTWfZ1yZjR4/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXZlLmNv/bS93cC93cDM4NDky/NDEuanBn',
      status: 'ABANDONED',
      rating: 7,
      hoursPlayed: 12,
      platformId: switch_.id,
      genres: [platformer.id, fighting.id],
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