
import { useState, useCallback, useEffect, useRef } from 'react';
import { FSM } from '../utils/fsmEngine';

export const useFSM = (initialConfig) => {
  const [config, setConfig] = useState(initialConfig);
  const [inputString, setInputString] = useState('');
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [simulationSteps, setSimulationSteps] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000);
  const [error, setError] = useState(null);
  const [quizMode, setQuizMode] = useState(false);
  const [isWaitingForQuiz, setIsWaitingForQuiz] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState(null); // { correct: boolean, message: string }

  const fsmRef = useRef(null);

  useEffect(() => {
    if (config) {
      try {
        fsmRef.current = new FSM(config);
        setError(null);
      } catch (err) {
        setError(err.message);
      }
    }
  }, [config]);

  const startSimulation = useCallback((input) => {
    if (!fsmRef.current) return;
    setInputString(input);
    const steps = fsmRef.current.simulate(input);
    setSimulationSteps(steps);
    setCurrentStepIndex(-1);
    setIsPlaying(false);
  }, []);

  const stepForward = useCallback(() => {
    if (currentStepIndex < simulationSteps.length - 1) {
      if (quizMode) {
        if (!isWaitingForQuiz) {
          setCurrentStepIndex(prev => prev + 1);
          setIsWaitingForQuiz(true);
          setQuizFeedback(null);
          return true;
        }
        return false;
      }
      setCurrentStepIndex(prev => prev + 1);
      return true;
    }
    setIsPlaying(false);
    return false;
  }, [currentStepIndex, simulationSteps.length, quizMode, isWaitingForQuiz]);

  const submitQuizAnswer = useCallback((guessedOutput, guessedNextState) => {
    const actualStep = simulationSteps[currentStepIndex];
    if (!actualStep) return;

    const isCorrect = guessedOutput === actualStep.output && 
                     guessedNextState === actualStep.nextState;
    
    setQuizFeedback({
      correct: isCorrect,
      message: isCorrect ? "Correct! Well done." : `Incorrect. Expected ${actualStep.nextState} with output ${actualStep.output}`
    });

    if (isCorrect) {
      setTimeout(() => {
        setIsWaitingForQuiz(false);
        setQuizFeedback(null);
      }, 1500);
    }
  }, [currentStepIndex, simulationSteps]);

  const stepBackward = useCallback(() => {
    if (currentStepIndex >= 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }, [currentStepIndex]);

  const resetSimulation = useCallback(() => {
    setCurrentStepIndex(-1);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        const canContinue = stepForward();
        if (!canContinue) {
          setIsPlaying(false);
        }
      }, playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, stepForward]);

  const currentStep = currentStepIndex >= 0 ? simulationSteps[currentStepIndex] : null;

  return {
    config,
    setConfig,
    inputString,
    setInputString,
    currentStepIndex,
    simulationSteps,
    currentStep,
    isPlaying,
    setIsPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    error,
    quizMode,
    setQuizMode,
    isWaitingForQuiz,
    setIsWaitingForQuiz,
    quizFeedback,
    startSimulation,
    stepForward,
    stepBackward,
    resetSimulation,
    submitQuizAnswer
  };
};
