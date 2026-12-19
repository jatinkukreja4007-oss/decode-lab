import { trace, Player } from '../src/engine/index.ts'
const tape = trace('binary', '1,4,6,8,9;8')
const player = new Player(tape, p => console.log(p.current.operation, p.current.explanation))
console.log(player.current)
while (player.index < player.last) player.next()
console.log('Result', player.current.state.result)
