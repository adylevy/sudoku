"use client";

import type React from "react";
import { useState, useEffect } from "react";
import {
  generateSudoku,
  type Difficulty,
  type NumberRange,
} from "../utils/sudokuGenerator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Printer, RefreshCw } from "lucide-react";
import styles from "./Sudoku.module.css";

const Sudoku: React.FC = () => {
  const [board, setBoard] = useState<number[][]>([]);
  const [initialBoard, setInitialBoard] = useState<number[][]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [numberRange, setNumberRange] = useState<NumberRange>("adults");
  const [selectedNumberRange, setSelectedNumberRange] =
    useState<NumberRange>("adults");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seed, setSeed] = useState<string>("");
  const [inputSeed, setInputSeed] = useState<string>("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const seedFromUrl = urlParams.get("seed");
    if (seedFromUrl) {
      setInputSeed(seedFromUrl);
      const [storedNumberRange] = seedFromUrl.split("-");
      setSelectedNumberRange(storedNumberRange as NumberRange);
      setNumberRange(storedNumberRange as NumberRange);
      generateNewGame(seedFromUrl);
    } else {
      generateNewGame();
    }
  }, []);

  const generateNewGame = (customSeed?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { board: newBoard, seed: newSeed } = generateSudoku(
        difficulty,
        selectedNumberRange,
        customSeed
      );
      setBoard(newBoard);
      setInitialBoard(newBoard.map((row) => [...row]));
      setNumberRange(selectedNumberRange);
      setSeed(newSeed);
      updateUrl(newSeed);
    } catch (err) {
      setError("Failed to generate puzzle. Please try again.");
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUrl = (newSeed: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("seed", newSeed);
    window.history.pushState({}, "", url);
  };

  const handleInputChange = (row: number, col: number, value: string) => {
    const maxNumber = numberRange === "kids" ? 6 : 9;
    const newValue = value === "" ? 0 : Number.parseInt(value, 10);
    if (isNaN(newValue) || newValue < 0 || newValue > maxNumber) return;

    const newBoard = board.map((r) => [...r]);
    newBoard[row][col] = newValue;
    setBoard(newBoard);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSeedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const [storedNumberRange] = inputSeed.split("-");
    setSelectedNumberRange(storedNumberRange as NumberRange);
    setNumberRange(storedNumberRange as NumberRange);
    generateNewGame(inputSeed);
  };

  return (
    <div className={`${styles.sudokuContainer} printable-content`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Sudoku</h1>
        <p className={styles.subtitle}>Generate, play & print puzzles</p>
      </div>

      <div className={styles.controls}>
        <div className={styles.selectWrapper}>
          <Select
            value={difficulty}
            onValueChange={(value: Difficulty) => setDifficulty(value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="veryEasy">Very Easy</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
              <SelectItem value="expert">Expert</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className={styles.selectWrapper}>
          <Select
            value={selectedNumberRange}
            onValueChange={(value: NumberRange) =>
              setSelectedNumberRange(value)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="kids">Kids (1–6)</SelectItem>
              <SelectItem value="adults">Adults (1–9)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className={styles.generateBtn}>
          <Button
            onClick={() => generateNewGame()}
            disabled={isLoading}
            className="w-full"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            {isLoading ? "Generating…" : "Generate"}
          </Button>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.boardCard}>
        {isLoading ? (
          <div className={styles.loadingBoard}>Generating puzzle…</div>
        ) : (
          <div
            className={`${styles.board} ${styles[numberRange]} printable-board`}
          >
            {board.map((row, rowIndex) => (
              <div key={rowIndex} className={styles.row}>
                {row.map((cell, colIndex) => {
                  const isInitial = initialBoard[rowIndex]?.[colIndex] !== 0;
                  return (
                    <input
                      key={`${rowIndex}-${colIndex}`}
                      type="number"
                      min="1"
                      max={numberRange === "kids" ? "6" : "9"}
                      value={cell === 0 ? "" : cell}
                      onChange={(e) =>
                        handleInputChange(rowIndex, colIndex, e.target.value)
                      }
                      className={`${styles.cell} ${
                        isInitial ? styles.initial : ""
                      } printable-cell ${
                        isInitial ? "printable-cell-initial" : ""
                      }`}
                      readOnly={isInitial}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {seed && !isLoading && (
          <div className={styles.seedRow}>
            <span className={styles.seedLabel}>Seed</span>
            <span className={styles.seedValue}>{seed}</span>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <Button
          variant="outline"
          onClick={() => generateNewGame()}
          disabled={isLoading}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          New Game
        </Button>
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
      </div>

      <div className={styles.loadSection}>
        <form onSubmit={handleSeedSubmit} className={styles.loadForm}>
          <Input
            type="text"
            value={inputSeed}
            onChange={(e) => setInputSeed(e.target.value)}
            placeholder="Paste a seed to load a puzzle…"
          />
          <Button type="submit" variant="secondary">
            Load
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Sudoku;
