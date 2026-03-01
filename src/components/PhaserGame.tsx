'use client'

import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';

export default function PhaserGame() {
    const gameRef = useRef<Phaser.Game | null>(null);
    const [autoMode, setAutoMode] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        class MainScene extends Phaser.Scene {
            dog!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
            cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
            nameText!: Phaser.GameObjects.Text;
            bubbleGraphic!: Phaser.GameObjects.Graphics;
            targetAutoVel: { x: number, y: number } | null = null;
            targetClickPos: { x: number, y: number } | null = null;

            constructor() {
                super({ key: 'MainScene' });
            }

            preload() {
                // Load the exact atlas JSON we generated 
                this.load.atlas('dog', '/dog_final.png', '/dog_atlas.json');
            }

            create() {
                const { width, height } = this.scale;
                // Generate animations based on 4 directions matching the user's rows map
                const dirs = ['down', 'left', 'right', 'up'];
                dirs.forEach((dir) => {
                    this.anims.create({
                        key: dir,
                        frames: this.anims.generateFrameNames('dog', { prefix: dir + '_', start: 0, end: 3 }),
                        frameRate: 6,
                        repeat: -1,
                        yoyo: true // smooth walk
                    });
                });

                // Add player (dog) at the center of the screen
                this.dog = this.physics.add.sprite(width / 2, height / 2, 'dog', 'down_0');

                // Adjust collision size appropriately for the new isolated character
                this.dog.body.setSize(100, 50);
                this.dog.body.setOffset(45, 140);

                this.dog.setCollideWorldBounds(true);
                // Scale back to 1.0 or slightly adjusted since the frames are big now
                this.dog.setScale(0.8);

                if (this.input.keyboard) {
                    this.cursors = this.input.keyboard.createCursorKeys();
                }

                // Listen for clicks to set target position
                this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                    if (!(window as any).isAutoMode) {
                        this.targetClickPos = { x: pointer.worldX, y: pointer.worldY };
                    }
                });

                // Add name tag and background bubble
                // Draw graphic for the chat bubble
                this.bubbleGraphic = this.add.graphics();

                // Set up text
                const myPetName = "🐶 Leo"; // Dog's name
                this.nameText = this.add.text(0, 0, myPetName, {
                    fontFamily: '"Press Start 2P", Courier, monospace',
                    fontSize: '12px',
                    color: '#000000',
                    align: 'center'
                });
                this.nameText.setOrigin(0.5, 0.5);

                // Handle resize
                this.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
                    this.physics.world.setBounds(0, 0, gameSize.width, gameSize.height);
                });

                // Set up 5 second timer for Auto Walk
                this.time.addEvent({
                    delay: 5000,
                    callback: () => {
                        if (!(window as any).isAutoMode) return;

                        // Pick random direction vector
                        const dirs = [
                            { x: -1, y: 0 }, { x: 1, y: 0 },
                            { x: 0, y: -1 }, { x: 0, y: 1 },
                            { x: -1, y: -1 }, { x: 1, y: -1 },
                            { x: -1, y: 1 }, { x: 1, y: 1 }
                        ];
                        const choice = dirs[Math.floor(Math.random() * dirs.length)];
                        this.targetAutoVel = choice;

                        // Stop walking after 2 seconds
                        this.time.delayedCall(2000, () => {
                            this.targetAutoVel = null;
                        });
                    },
                    loop: true
                });
            }

            update() {
                if (!this.dog || !this.cursors) return;

                let velX = 0;
                let velY = 0;
                let animDir = '';

                if (!(window as any).isAutoMode) {
                    if (this.cursors.left.isDown) velX = -1;
                    else if (this.cursors.right.isDown) velX = 1;

                    if (this.cursors.up.isDown) velY = -1;
                    else if (this.cursors.down.isDown) velY = 1;

                    // If keyboard is used, cancel click target
                    if (velX !== 0 || velY !== 0) {
                        this.targetClickPos = null;
                    } else if (this.targetClickPos) {
                        // Move towards clicked position
                        const dx = this.targetClickPos.x - this.dog.x;
                        const dy = this.targetClickPos.y - this.dog.y;
                        const distance = Math.sqrt(dx * dx + dy * dy);

                        if (distance > 10) { // Stop threshold
                            velX = dx;
                            velY = dy;
                        } else {
                            this.targetClickPos = null;
                        }
                    }
                } else {
                    if (this.targetAutoVel) {
                        velX = this.targetAutoVel.x;
                        velY = this.targetAutoVel.y;
                    }
                }

                // Speed normalization
                const speed = 250;
                const length = Math.sqrt(velX * velX + velY * velY);
                if (length > 0) {
                    velX /= length;
                    velY /= length;
                }

                this.dog.setVelocity(velX * speed, velY * speed);

                // Animation selection based on velocity vector
                // The user only has 4 directions, so favor highest velocity, or favor horizontal
                if (velY !== 0 || velX !== 0) {
                    if (Math.abs(velX) > Math.abs(velY) || velY === 0) {
                        animDir = velX > 0 ? 'right' : 'left';
                    } else {
                        animDir = velY > 0 ? 'down' : 'up';
                    }
                }

                // Flip Sprite if walking left and use "right" animation
                if (animDir === 'left') {
                    this.dog.setFlipX(true);
                    animDir = 'right'; // use the right-facing frames
                } else if (animDir) {
                    this.dog.setFlipX(false);
                }

                // Nano / fine tuning for animation frames 
                if (animDir) {
                    this.dog.anims.play(animDir, true);
                } else {
                    this.dog.anims.stop();
                }

                // Update Name Bubble Position
                const textX = this.dog.x;
                const textY = this.dog.y - 100; // Place above the dog's head
                this.nameText.setPosition(textX, textY);

                this.bubbleGraphic.clear();
                this.bubbleGraphic.fillStyle(0xffffff, 0.9);
                this.bubbleGraphic.lineStyle(2, 0x000000, 1);

                const paddingW = 20;
                const paddingH = 12;
                const bubW = this.nameText.width + paddingW;
                const bubH = this.nameText.height + paddingH;
                const bubX = textX - bubW / 2;
                const bubY = textY - bubH / 2;

                // Draw rounded rectangle for bubble
                this.bubbleGraphic.fillRoundedRect(bubX, bubY, bubW, bubH, 8);
                this.bubbleGraphic.strokeRoundedRect(bubX, bubY, bubW, bubH, 8);

                // Draw bubble tail pointing down to dog
                this.bubbleGraphic.fillTriangle(
                    textX - 8, bubY + bubH,
                    textX + 8, bubY + bubH,
                    textX, bubY + bubH + 10
                );
                // Simple tail contour
                this.bubbleGraphic.beginPath();
                this.bubbleGraphic.moveTo(textX - 8, bubY + bubH);
                this.bubbleGraphic.lineTo(textX, bubY + bubH + 10);
                this.bubbleGraphic.lineTo(textX + 8, bubY + bubH);
                this.bubbleGraphic.strokePath();

                // Remove line overlapping the tail inside
                this.bubbleGraphic.fillStyle(0xffffff, 1);
                this.bubbleGraphic.fillRect(textX - 7, bubY + bubH - 2, 14, 4);

                // Z-Index ordering (Depth)
                this.nameText.setDepth(10);
                this.bubbleGraphic.setDepth(9);
                this.dog.setDepth(5);
            }
        }

        const config: Phaser.Types.Core.GameConfig = {
            type: Phaser.AUTO,
            scale: {
                mode: Phaser.Scale.RESIZE,
                parent: 'phaser-container',
                width: '100%',
                height: '100%',
            },
            transparent: true,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { x: 0, y: 0 },
                    debug: false // Turned OFF dev collision lines
                }
            },
            scene: MainScene
        };

        gameRef.current = new Phaser.Game(config);

        return () => {
            gameRef.current?.destroy(true);
            gameRef.current = null;
        };
    }, []);

    return (
        <div className="relative w-full h-full bg-transparent">
            {/* Background Image behind Phaser */}
            <img src="/bg.jpg" alt="Background" className="absolute inset-0 w-full h-full object-cover z-0" />

            {/* Container for Phaser which will be full screen on top */}
            <div id="phaser-container" className="absolute inset-0 w-full h-full z-10" />

            {/* Floating UI */}
            <div className="absolute top-6 right-6 z-50">
                <button
                    onClick={() => {
                        const nextMode = !autoMode;
                        setAutoMode(nextMode);
                        (window as any).isAutoMode = nextMode;
                    }}
                    className={`px-6 py-3 rounded-full font-bold shadow-2xl transition-all duration-300 backdrop-blur-md outline-none border border-white/20
                        ${autoMode
                            ? 'bg-amber-500/80 hover:bg-amber-400 text-black shadow-amber-500/50'
                            : 'bg-zinc-800/80 hover:bg-zinc-700 text-amber-500 shadow-xl'
                        }
                    `}
                >
                    {autoMode ? '🐾 Auto Walk: ON' : '🧍 Auto Walk: OFF'}
                </button>
            </div>
        </div>
    );
}
