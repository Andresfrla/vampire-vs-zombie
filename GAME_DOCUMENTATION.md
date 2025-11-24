# Vampires VS Zombies - Game Documentation

## Overview
A 2D action platformer game built with Next.js 16, TypeScript, and HTML5 Canvas. Players control a vampire who must survive waves of falling zombies while collecting power-ups.

## Game Features

### Gameplay
- **Player Character**: Vampire with 3 HP
- **Enemies**: Zombies that spawn from the top and walk on platforms
- **Power-ups**: Pumpkins that grant temporary invincibility
- **Platforms**: Two floating platforms for strategic movement
- **Win Condition**: Survive 2000 frames with no zombies remaining
- **Lose Condition**: HP reaches zero

### Controls
- **Arrow Left (←)**: Move left
- **Arrow Right (→)**: Move right
- **Arrow Up (↑)**: Jump

### Power-up System
When the vampire collects a pumpkin:
- Transforms into an invincible "pumpkin portal" form
- Duration: 2.9 seconds
- Destroys zombies on contact instead of taking damage
- Visual transformation with animated sprite

## Technical Improvements

### Architecture
1. **TypeScript Migration**: Full type safety with interfaces for game objects
2. **Component-Based Structure**: Separated game logic into modular classes
3. **React Integration**: Proper React hooks for game loop management
4. **State Management**: Clean game state transitions (intro → playing → won/lost)

### Code Organization
```
app/
├── components/
│   └── Game.tsx           # Main game component
├── game/
│   ├── Background.ts      # Background rendering
│   ├── Block.ts          # Platform objects
│   ├── Vampire.ts        # Player character
│   ├── Zombie.ts         # Enemy entities
│   └── Pumpkin.ts        # Power-up items
├── types/
│   └── game.ts           # TypeScript interfaces
└── page.tsx              # Entry point
```

### Game Classes

#### Background
- Renders the battleground image
- Handles canvas dimensions

#### Vampire
- Player movement and animation
- Collision detection
- Health management
- Power-up transformation
- Sprite animation (5 frames × 4 positions)

#### Zombie
- Random spawn positions
- Bidirectional movement (left/right)
- Platform collision
- Sprite animation (5 frames)
- Wrap-around screen edges

#### Pumpkin
- Falling power-up collectible
- Animated sprite (8 frames)
- Grants temporary invincibility

#### Block
- Two floating platforms
- Collision detection for player and zombies

### Game Configuration
```typescript
const GAME_CONFIG = {
  canvasWidth: 1100,
  canvasHeight: 600,
  gravity: 9.0,
  zombieSpawnRate: 200,      // frames
  pumpkinSpawnRate: 550,     // frames
  winConditionFrames: 2000,
};
```

### UI/UX Improvements

1. **Intro Screen**
   - Game logo display
   - Instructions overlay
   - Start button with hover effects
   - Background image

2. **Game Screen**
   - Canvas with red border
   - HP display (top-left)
   - Logo header
   - Control hints

3. **Win Screen**
   - "You Win" image display
   - Victory message
   - "Play Again" button
   - Animated text

4. **Lose Screen**
   - "Game Over" image display
   - Defeat message
   - "Try Again" button
   - Animated text

### Asset Integration
All game assets are loaded from `/public/assets/`:
- `Battleground.png` - Game background
- `vampireSprite.png` - Player sprite sheet
- `pumpkinPortal.png` - Power-up transformation
- `zombieSprite.png` - Enemy sprite sheet
- `zombieSpriteInverted.png` - Enemy facing left
- `PumpkinSprite.png` - Collectible sprite
- `block.png` - Platform texture
- `logo.png` - Game logo
- `youWin.png` - Victory screen
- `youLose.png` - Defeat screen
- `bg.jpg` - Menu background

### Performance Optimizations

1. **Image Preloading**: All images load before rendering
2. **Animation Frame Management**: Proper cleanup of requestAnimationFrame
3. **Event Listener Cleanup**: Keyboard events removed on unmount
4. **Conditional Rendering**: State-based screen rendering

### Collision Detection
- AABB (Axis-Aligned Bounding Box) collision
- Player-enemy collision with HP loss
- Player-powerup collision with transformation
- Player-platform and enemy-platform collision
- Screen edge wrapping for player and enemies

### Animation System
- Frame-based sprite animation
- Direction-based sprite positioning (left/right/jump/idle)
- Smooth transitions between animation states
- 20-30 frame intervals for animation updates

## Development

### Running the Game
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### Building for Production
```bash
npm run build
npm start
```

### Technologies Used
- **Next.js 16**: React framework with Turbopack
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Styling and animations
- **HTML5 Canvas**: 2D game rendering
- **React Hooks**: State and effect management

## Game Balance

- **Player HP**: 3 hits before game over
- **Zombie Spawn Rate**: Every 200 frames (~3.3 seconds at 60fps)
- **Pumpkin Spawn Rate**: Every 550 frames (~9 seconds)
- **Invincibility Duration**: 2.9 seconds
- **Win Requirement**: 2000 frames + no zombies (~33 seconds)

## Future Enhancements

Potential improvements:
- Score system based on zombies destroyed
- Multiple levels with increasing difficulty
- Sound effects and background music
- Mobile touch controls
- High score persistence
- Additional enemy types
- More power-up varieties
- Boss battles
- Multiplayer mode

## Credits

Original game concept recreated and enhanced with modern web technologies.
