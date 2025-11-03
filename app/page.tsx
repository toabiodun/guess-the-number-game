"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Card } from "@/components/ui/card"

export default function GuessNumberGame() {
  const [maxNumber, setMaxNumber] = useState(100)
  const [gameStarted, setGameStarted] = useState(false)
  const [targetNumber, setTargetNumber] = useState<number | null>(null)
  const [currentGuess, setCurrentGuess] = useState("")
  const [attempts, setAttempts] = useState<number[]>([])
  const [message, setMessage] = useState("")
  const [gameWon, setGameWon] = useState(false)
  const [isClient, setIsClient] = useState(false)

  // FIX: Only run on client side to prevent hydration mismatch
  useEffect(() => {
    setIsClient(true)
  }, [])

  const startGame = () => {
    if (maxNumber < 1) {
      setMessage("Maximum number must be greater than 0")
      return
    }
    const random = Math.floor(Math.random() * maxNumber) + 1
    setTargetNumber(random)
    setGameStarted(true)
    setAttempts([])
    setCurrentGuess("")
    setMessage(`Game started! Guess a number from 1 to ${maxNumber}`)
    setGameWon(false)
  }

  const makeGuess = () => {
    if (!gameStarted || targetNumber === null) {
      setMessage("Start the game first!")
      return
    }

    const guess = Number.parseInt(currentGuess)

    if (isNaN(guess)) {
      setMessage("Enter a valid number!")
      return
    }

    if (guess < 1 || guess > maxNumber) {
      setMessage(`Number must be between 1 and ${maxNumber}`)
      return
    }

    const newAttempts = [...attempts, guess]
    setAttempts(newAttempts)

    if (guess === targetNumber) {
      setMessage(`Congratulations! You guessed the number ${targetNumber} in ${newAttempts.length} attempts!`)
      setGameWon(true)
    } else if (guess < targetNumber) {
      setMessage(`Too low! Try a higher number. (Attempt ${newAttempts.length})`)
    } else {
      setMessage(`Too high! Try a lower number. (Attempt ${newAttempts.length})`)
    }

    setCurrentGuess("")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      makeGuess()
    }
  }

  const getSliderValue = (index: number) => {
    if (attempts.length > index) {
      return [(attempts[index] / maxNumber) * 100]
    }
    return [0]
  }

  // FIX: Show loading during server-side rendering
  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 p-4">
        <Card className="w-full max-w-md p-6 shadow-xl">
          <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">Guess the Number!</h1>
          <div className="text-center text-gray-600">Loading game...</div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md p-6 shadow-xl">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">Guess the Number!</h1>

        <div className="flex gap-2 mb-6">
          <Input
            type="number"
            value={maxNumber}
            onChange={(e) => setMaxNumber(Number.parseInt(e.target.value) || 0)}
            disabled={gameStarted && !gameWon}
            className="w-24"
            min="1"
          />
          <Button onClick={startGame} disabled={gameStarted && !gameWon} className="flex-1">
            Start
          </Button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="space-y-2">
            <Slider value={getSliderValue(0)} max={100} disabled className="cursor-default" />
          </div>
          <div className="space-y-2">
            <Slider value={getSliderValue(1)} max={100} disabled className="cursor-default" />
          </div>
          <div className="space-y-2">
            <Slider value={getSliderValue(2)} max={100} disabled className="cursor-default" />
          </div>
        </div>

        {message && (
          <div
            className={`mb-4 p-3 rounded-md text-sm ${
              gameWon
                ? "bg-green-100 text-green-800 border border-green-300"
                : "bg-blue-100 text-blue-800 border border-blue-300"
            }`}
          >
            {message}
          </div>
        )}

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-sm text-gray-600 mb-1 block">Guess</label>
            <Input
              type="number"
              value={currentGuess}
              onChange={(e) => setCurrentGuess(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!gameStarted || gameWon}
              placeholder="Enter a number"
              min="1"
              max={maxNumber}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={startGame} variant="outline">
              New
            </Button>
          </div>
        </div>

        {attempts.length > 0 && (
          <div className="mt-4 p-3 bg-gray-50 rounded-md">
            <p className="text-sm font-medium text-gray-700 mb-2">Attempts ({attempts.length}):</p>
            <div className="flex flex-wrap gap-2">
              {attempts.map((attempt, index) => (
                <span
                  key={index}
                  className={`px-2 py-1 rounded text-sm ${
                    attempt === targetNumber
                      ? "bg-green-200 text-green-800"
                      : attempt < (targetNumber || 0)
                        ? "bg-orange-200 text-orange-800"
                        : "bg-purple-200 text-purple-800"
                  }`}
                >
                  {attempt}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}