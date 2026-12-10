/**
 * Deterministic 3D Grid Puzzle Simulator for Tasaf Logic Quest 3D (Ages 5–10).
 * Zero heavy physics engine required — fast, predictable, offline-ready, and 100% unit-testable.
 */

export const DIRECTIONS = ['NORTH', 'EAST', 'SOUTH', 'WEST']

export const DIR_VECTORS = {
  NORTH: { dx: 0, dz: -1, angle: Math.PI },
  EAST: { dx: 1, dz: 0, angle: Math.PI / 2 },
  SOUTH: { dx: 0, dz: 1, angle: 0 },
  WEST: { dx: -1, dz: 0, angle: -Math.PI / 2 },
}

export const COMMAND_CATALOG = {
  MOVE_FORWARD: {
    id: 'MOVE_FORWARD',
    icon: '⬆️',
    label: 'Maju',
    color: 'bg-emerald-500 border-emerald-300 text-white',
  },
  TURN_LEFT: {
    id: 'TURN_LEFT',
    icon: '↩️',
    label: 'Kiri',
    color: 'bg-sky-500 border-sky-300 text-white',
  },
  TURN_RIGHT: {
    id: 'TURN_RIGHT',
    icon: '↪️',
    label: 'Kanan',
    color: 'bg-indigo-500 border-indigo-300 text-white',
  },
  JUMP: {
    id: 'JUMP',
    icon: '🦘',
    label: 'Lompat',
    color: 'bg-amber-500 border-amber-300 text-slate-950',
  },
  LOOP_2: {
    id: 'LOOP_2',
    icon: '🔁×2',
    label: 'Ulang 2x',
    color: 'bg-purple-600 border-purple-300 text-white',
    isModifier: true,
  },
  LOOP_3: {
    id: 'LOOP_3',
    icon: '🔁×3',
    label: 'Ulang 3x',
    color: 'bg-purple-600 border-purple-300 text-white',
    isModifier: true,
  },
  LOOP_4: {
    id: 'LOOP_4',
    icon: '🔁×4',
    label: 'Ulang 4x',
    color: 'bg-purple-700 border-purple-300 text-white',
    isModifier: true,
  },
  LOOP2_PAIR: {
    id: 'LOOP2_PAIR',
    icon: '🔁2×(2)',
    label: '2x Paket',
    color: 'bg-fuchsia-600 border-fuchsia-300 text-white',
    isModifier: true,
  },
  IF_BLUE_RIGHT: {
    id: 'IF_BLUE_RIGHT',
    icon: '🟦↪️',
    label: 'Biru→Kanan',
    color: 'bg-blue-600 border-cyan-300 text-white',
  },
  IF_BLUE_LEFT: {
    id: 'IF_BLUE_LEFT',
    icon: '🟦↩️',
    label: 'Biru→Kiri',
    color: 'bg-blue-600 border-cyan-300 text-white',
  },
  IF_YELLOW_JUMP: {
    id: 'IF_YELLOW_JUMP',
    icon: '🟨🦘',
    label: 'Kuning→Lompat',
    color: 'bg-yellow-400 border-yellow-200 text-slate-950',
  },
}

export function turnDirection(currentDir, turn) {
  const idx = DIRECTIONS.indexOf(currentDir)
  if (idx === -1) return 'EAST'
  if (turn === 'LEFT') {
    return DIRECTIONS[(idx + 3) % 4]
  }
  return DIRECTIONS[(idx + 1) % 4]
}

/**
 * Expands loop modifier cards into atomic executable actions while preserving source index.
 */
export function expandCommands(program = []) {
  const expanded = []
  let i = 0

  while (i < program.length) {
    const cmd = program[i]
    if (cmd === 'LOOP_2' || cmd === 'LOOP_3' || cmd === 'LOOP_4') {
      const count = cmd === 'LOOP_2' ? 2 : cmd === 'LOOP_3' ? 3 : 4
      const nextCmd = program[i + 1]
      if (nextCmd && !COMMAND_CATALOG[nextCmd]?.isModifier) {
        for (let r = 0; r < count; r++) {
          expanded.push({ action: nextCmd, sourceIndex: i + 1 })
        }
        i += 2
        continue
      }
      i += 1
      continue
    }

    if (cmd === 'LOOP2_PAIR') {
      const c1 = program[i + 1]
      const c2 = program[i + 2]
      for (let r = 0; r < 2; r++) {
        if (c1 && !COMMAND_CATALOG[c1]?.isModifier) {
          expanded.push({ action: c1, sourceIndex: i + 1 })
        }
        if (c2 && !COMMAND_CATALOG[c2]?.isModifier) {
          expanded.push({ action: c2, sourceIndex: i + 2 })
        }
      }
      i += 3
      continue
    }

    expanded.push({ action: cmd, sourceIndex: i })
    i += 1
  }

  return expanded
}

const cloneGridWithBridge = (stage, patternSolved) => {
  const grid = stage.grid.map((row) => [...row])
  if (stage.patternQuestion?.bridgeTile && patternSolved) {
    const { x, z } = stage.patternQuestion.bridgeTile
    if (grid[z] && grid[z][x] !== undefined) {
      grid[z][x] = 'G'
    }
  }
  return grid
}

const getTileAt = (grid, x, z) => {
  if (z < 0 || z >= grid.length) return 'W'
  if (x < 0 || x >= grid[z].length) return 'W'
  return grid[z][x] || 'W'
}

const isBlockingTile = (tile, doorOpen) => {
  if (tile === 'R') return true
  if (tile === 'D' && !doorOpen) return true
  return false
}

/**
 * Simulates a child's command list on a 3D stage and returns step-by-step animation frames + outcome.
 */
export function simulateStageProgram(stage, program = [], options = {}) {
  const patternSolved =
    stage.patternQuestion ? Boolean(options.patternSolved) : true

  const grid = cloneGridWithBridge(stage, patternSolved)
  let x = stage.start.x
  let z = stage.start.z
  let dir = stage.start.dir || 'EAST'
  let crates = (stage.crates || []).map((c, idx) => ({
    id: c.id || `crate_${idx}`,
    x: c.x,
    z: c.z,
  }))
  let doorOpen = Boolean(stage.doorInitiallyOpen)
  const collectedCoins = new Set()

  const checkCoinPickup = (px, pz) => {
    const coins = stage.coins || []
    coins.forEach((coin, idx) => {
      if (coin.x === px && coin.z === pz) {
        collectedCoins.add(idx)
      }
    })
  }

  const checkButtonTrigger = (px, pz, crateList) => {
    if (getTileAt(grid, px, pz) === 'B') {
      doorOpen = true
    }
    for (const c of crateList) {
      if (getTileAt(grid, c.x, c.z) === 'B') {
        doorOpen = true
      }
    }
  }

  checkCoinPickup(x, z)
  checkButtonTrigger(x, z, crates)

  const frames = [
    {
      x,
      z,
      dir,
      jump: false,
      crates: crates.map((c) => ({ ...c })),
      doorOpen,
      collectedCount: collectedCoins.size,
      sourceIndex: -1,
    },
  ]

  const atomicSteps = expandCommands(program)
  let status = 'incomplete'
  let failReason = ''

  const tryStepForward = (sourceIndex) => {
    const vec = DIR_VECTORS[dir]
    const nx = x + vec.dx
    const nz = z + vec.dz
    const targetTile = getTileAt(grid, nx, nz)

    if (isBlockingTile(targetTile, doorOpen)) {
      status = 'blocked'
      failReason =
        targetTile === 'D'
          ? 'Gerbang kristal masih terkunci! Cari tombol pembukanya dulu ya.'
          : 'Ups, jalannya terhalang batu! Coba belok atau lompat.'
      return false
    }

    // Check crate collision & push
    const crateIdx = crates.findIndex((c) => c.x === nx && c.z === nz)
    if (crateIdx !== -1) {
      const bx = nx + vec.dx
      const bz = nz + vec.dz
      const behindTile = getTileAt(grid, bx, bz)
      const otherCrate = crates.some((c) => c.x === bx && c.z === bz)
      if (
        behindTile === 'W' ||
        isBlockingTile(behindTile, doorOpen) ||
        otherCrate
      ) {
        status = 'blocked'
        failReason = 'Peti kayu tidak bisa didorong ke sana!'
        return false
      }
      crates = crates.map((c, idx) =>
        idx === crateIdx ? { ...c, x: bx, z: bz } : c
      )
    }

    x = nx
    z = nz
    checkCoinPickup(x, z)
    checkButtonTrigger(x, z, crates)

    frames.push({
      x,
      z,
      dir,
      jump: false,
      crates: crates.map((c) => ({ ...c })),
      doorOpen,
      collectedCount: collectedCoins.size,
      sourceIndex,
    })

    if (targetTile === 'W') {
      status = 'water'
      failReason = 'Byuur! Tercebur ke air. Yuk susun ulang langkahnya!'
      return false
    }

    // Ice sliding mechanic
    let safety = 0
    while (getTileAt(grid, x, z) === 'I' && safety < 10) {
      safety++
      const sx = x + vec.dx
      const sz = z + vec.dz
      const slideTile = getTileAt(grid, sx, sz)
      const slideCrate = crates.some((c) => c.x === sx && c.z === sz)
      if (isBlockingTile(slideTile, doorOpen) || slideCrate) {
        break
      }
      x = sx
      z = sz
      checkCoinPickup(x, z)
      checkButtonTrigger(x, z, crates)
      frames.push({
        x,
        z,
        dir,
        jump: false,
        crates: crates.map((c) => ({ ...c })),
        doorOpen,
        collectedCount: collectedCoins.size,
        sourceIndex,
      })
      if (slideTile === 'W') {
        status = 'water'
        failReason = 'Meluncur ke air! Hati-hati di ubin es licin.'
        return false
      }
    }

    return true
  }

  const tryJumpForward = (sourceIndex) => {
    const vec = DIR_VECTORS[dir]
    const lx = x + vec.dx * 2
    const lz = z + vec.dz * 2
    const landTile = getTileAt(grid, lx, lz)
    const crateOnLand = crates.some((c) => c.x === lx && c.z === lz)

    if (isBlockingTile(landTile, doorOpen) || crateOnLand) {
      status = 'blocked'
      failReason = 'Tempat mendarat lompatan terhalang!'
      return false
    }

    x = lx
    z = lz
    checkCoinPickup(x, z)
    checkButtonTrigger(x, z, crates)

    frames.push({
      x,
      z,
      dir,
      jump: true,
      crates: crates.map((c) => ({ ...c })),
      doorOpen,
      collectedCount: collectedCoins.size,
      sourceIndex,
    })

    if (landTile === 'W') {
      status = 'water'
      failReason = 'Lompatannya mendarat di air! Periksa arah hadapmu ya.'
      return false
    }
    return true
  }

  for (const step of atomicSteps) {
    const { action, sourceIndex } = step
    const currentTile = getTileAt(grid, x, z)

    if (action === 'TURN_LEFT') {
      dir = turnDirection(dir, 'LEFT')
      frames.push({
        x,
        z,
        dir,
        jump: false,
        crates: crates.map((c) => ({ ...c })),
        doorOpen,
        collectedCount: collectedCoins.size,
        sourceIndex,
      })
    } else if (action === 'TURN_RIGHT') {
      dir = turnDirection(dir, 'RIGHT')
      frames.push({
        x,
        z,
        dir,
        jump: false,
        crates: crates.map((c) => ({ ...c })),
        doorOpen,
        collectedCount: collectedCoins.size,
        sourceIndex,
      })
    } else if (action === 'MOVE_FORWARD') {
      if (!tryStepForward(sourceIndex)) break
    } else if (action === 'JUMP') {
      if (!tryJumpForward(sourceIndex)) break
    } else if (action === 'IF_BLUE_RIGHT') {
      if (currentTile === 'S_BLUE') {
        dir = turnDirection(dir, 'RIGHT')
      }
      if (!tryStepForward(sourceIndex)) break
    } else if (action === 'IF_BLUE_LEFT') {
      if (currentTile === 'S_BLUE') {
        dir = turnDirection(dir, 'LEFT')
      }
      if (!tryStepForward(sourceIndex)) break
    } else if (action === 'IF_YELLOW_JUMP') {
      if (currentTile === 'S_YELLOW') {
        if (!tryJumpForward(sourceIndex)) break
      } else {
        if (!tryStepForward(sourceIndex)) break
      }
    }

    if (x === stage.goal.x && z === stage.goal.z) {
      status = 'win'
      break
    }
  }

  if (status === 'incomplete' && x === stage.goal.x && z === stage.goal.z) {
    status = 'win'
  }

  if (status === 'incomplete') {
    failReason = 'Belum sampai ke Bintang Tujuan. Tambah atau ubah kartu langkahmu!'
  }

  let stars = 0
  if (status === 'win') {
    const totalCoins = (stage.coins || []).length
    const gotAllCoins = collectedCoins.size >= totalCoins
    const withinOptimal = program.length <= (stage.optimalCards || program.length)

    if (withinOptimal && gotAllCoins) {
      stars = 3
    } else if (withinOptimal || gotAllCoins) {
      stars = 2
    } else {
      stars = 1
    }
  }

  return {
    status,
    stars,
    failReason,
    frames,
    cardsUsed: program.length,
    collectedCoins: collectedCoins.size,
    grid,
  }
}
