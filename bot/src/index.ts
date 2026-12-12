import mineflayer from 'mineflayer'

const WALK_DISTANCE = 3
const MAX_WALK_TICKS = 40

const bot = mineflayer.createBot({
  host: '127.0.0.1',
  port: 25565,
  username: 'AgentCraftBot',
  version: '26.1',
  auth: 'offline',
  logErrors: false,
})

bot.once('spawn', async () => {
  const { x, y, z } = bot.entity.position
  console.log(`${bot.username} spawned at (${x}, ${y}, ${z})`)

  try {
    await walkForward()
  } catch (error) {
    console.error('Could not complete the walk.', error)
  }
})

async function walkForward() {
  // Let the world load and give observers a moment to see the bot spawn.
  await bot.waitForTicks(20)
  const start = bot.entity.position.clone()

  bot.setControlState('forward', true)
  try {
    for (let tick = 0; tick < MAX_WALK_TICKS; tick++) {
      await bot.waitForTicks(1)
      if (bot.entity.position.xzDistanceTo(start) >= WALK_DISTANCE) break
    }
  } finally {
    bot.setControlState('forward', false)
  }

  // Read the final position after the bot slows down.
  await bot.waitForTicks(5)
  const end = bot.entity.position
  const distance = end.xzDistanceTo(start)
  console.log(`Moved ${distance.toFixed(2)} blocks. New position: (${end.x.toFixed(2)}, ${end.y.toFixed(2)}, ${end.z.toFixed(2)})`)
}

bot.on('kicked', (reason) => {
  console.error('The server kicked the bot.', reason)
  process.exitCode = 1
})

bot.on('error', (error) => {
  console.error('The bot could not communicate with the Minecraft server.', error.message)
  process.exitCode = 1
})

bot.on('end', (reason) => console.log(`${bot.username} disconnected (${reason})`))

process.once('SIGINT', () => bot.quit())
process.once('SIGTERM', () => bot.quit())
