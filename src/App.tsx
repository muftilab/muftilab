import { useEffect, useMemo, useState } from 'react';
import { TopNav } from './components/TopNav';
import { ApperceptionPage } from './components/pages/ApperceptionPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { EvaluationPage } from './components/pages/EvaluationPage';
import { Lab3DPage } from './components/pages/Lab3DPage';
import { MaterialsPage } from './components/pages/MaterialsPage';
import { MissionsPage } from './components/pages/MissionsPage';
import { ObjectivesPage } from './components/pages/ObjectivesPage';
import { ResultsPage } from './components/pages/ResultsPage';
import { SplashPage } from './components/pages/SplashPage';
import { EVALUATION_QUESTIONS } from './data/curriculumData';
import { audioSynth } from './three/audioSynth';
import { HardwareComponentId, PageId, StudentProgress } from './types/mpi';

const STORAGE_KEY = 'mpi_sistem_komputer_v1';

const INITIAL_PROGRESS: StudentProgress = {
  studentName: '',
  avatarId: 'astro',
  visitedPages: [],
  apperceptionDone: false,
  materialsRead: [],
  inspectedComponents: [],
  missionScores: {
    mission1: null,
    mission2: null,
    mission3: null,
    mission4: null,
  },
  evaluationAnswers: {},
  evaluationSubmitted: false,
  reflectionNote: '',
  reflectionHabits: [],
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('splash');
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const [progress, setProgress] = useState<StudentProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write errors
    }
  }, [progress]);

  useEffect(() => {
    if (currentPage === 'materials' || currentPage === 'lab3d') {
      audioSynth.setMusicMood('explore');
    } else if (currentPage === 'missions' || currentPage === 'evaluation') {
      audioSynth.setMusicMood('mission');
    } else {
      audioSynth.setMusicMood('ambient');
    }
  }, [currentPage]);

  const navigate = (page: PageId) => {
    audioSynth.playClick();
    if (musicEnabled && !muted) {
      audioSynth.startMusicIfEnabled();
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setProgress((prev) =>
      prev.visitedPages.includes(page)
        ? prev
        : { ...prev, visitedPages: [...prev.visitedPages, page] }
    );
  };

  const handleStartAdventure = (name: string, avatarId: string) => {
    audioSynth.playSuccess();
    if (musicEnabled && !muted) {
      audioSynth.startMusicIfEnabled();
    }
    setProgress((prev) => ({
      ...prev,
      studentName: name,
      avatarId,
      visitedPages: prev.visitedPages.includes('dashboard')
        ? prev.visitedPages
        : [...prev.visitedPages, 'dashboard'],
    }));
    setCurrentPage('dashboard');
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioSynth.setMuted(next);
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    audioSynth.setMusicEnabled(next);
    if (next && muted) {
      setMuted(false);
      audioSynth.setMuted(false);
    }
  };

  const handleInspectComponent = (id: HardwareComponentId) => {
    setProgress((prev) =>
      prev.inspectedComponents.includes(id)
        ? prev
        : { ...prev, inspectedComponents: [...prev.inspectedComponents, id] }
    );
  };

  const handleMarkModuleRead = (moduleId: string) => {
    setProgress((prev) =>
      prev.materialsRead.includes(moduleId)
        ? prev
        : { ...prev, materialsRead: [...prev.materialsRead, moduleId] }
    );
  };

  const handleSaveMissionScore = (
    key: keyof StudentProgress['missionScores'],
    score: number
  ) => {
    setProgress((prev) => ({
      ...prev,
      missionScores: {
        ...prev.missionScores,
        [key]: Math.max(prev.missionScores[key] ?? 0, score),
      },
    }));
  };

  const handleSelectEvaluationAnswer = (qId: string, optionIdx: number) => {
    setProgress((prev) => ({
      ...prev,
      evaluationAnswers: {
        ...prev.evaluationAnswers,
        [qId]: optionIdx,
      },
    }));
  };

  const handleSubmitEvaluation = () => {
    setProgress((prev) => ({ ...prev, evaluationSubmitted: true }));
  };

  const handleResetEvaluation = () => {
    setProgress((prev) => ({
      ...prev,
      evaluationAnswers: {},
      evaluationSubmitted: false,
    }));
  };

  const handleUpdateReflection = (note: string, habits: string[]) => {
    setProgress((prev) => ({
      ...prev,
      reflectionNote: note,
      reflectionHabits: habits,
    }));
  };

  const handleRestartLearning = () => {
    setProgress({
      ...INITIAL_PROGRESS,
      studentName: progress.studentName,
      avatarId: progress.avatarId,
      visitedPages: ['dashboard'],
    });
    setCurrentPage('dashboard');
  };

  const unlockedBadges = useMemo(() => {
    const badges: string[] = [];
    if (progress.inspectedComponents.length >= 5) badges.push('explorer');
    if ((progress.missionScores.mission1 ?? 0) >= 70) badges.push('classifier');
    if (progress.missionScores.mission2 !== null && progress.missionScores.mission3 !== null) {
      badges.push('architect');
    }
    if (progress.missionScores.mission4 !== null) badges.push('detective');

    const correctEval = EVALUATION_QUESTIONS.filter(
      (q) => progress.evaluationAnswers[q.id] === q.correctIndex
    ).length;
    const evalScore = (correctEval / EVALUATION_QUESTIONS.length) * 100;
    if (progress.evaluationSubmitted && evalScore >= 80 && progress.reflectionNote.trim().length > 0) {
      badges.push('master');
    }
    return badges;
  }, [progress]);

  const overallProgress = useMemo(() => {
    let points = 0;
    if (progress.visitedPages.includes('objectives')) points += 10;
    if (progress.apperceptionDone) points += 10;
    points += Math.min(20, progress.materialsRead.length * 4);
    points += Math.min(20, Math.round((progress.inspectedComponents.length / 12) * 20));
    const missionsDone = Object.values(progress.missionScores).filter((v) => v !== null).length;
    points += missionsDone * 5;
    if (progress.evaluationSubmitted) points += 20;
    return Math.min(100, points);
  }, [progress]);

  if (currentPage === 'splash') {
    return (
      <SplashPage
        initialName={progress.studentName}
        initialAvatar={progress.avatarId}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        onStartAdventure={handleStartAdventure}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070B16] text-slate-100 flex flex-col">
      <TopNav
        currentPage={currentPage}
        onNavigate={navigate}
        studentName={progress.studentName || 'Penjelajah'}
        muted={muted}
        onToggleMute={handleToggleMute}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
        overallProgress={overallProgress}
      />

      <main className="flex-1">
        {currentPage === 'dashboard' && (
          <DashboardPage
            progress={progress}
            overallProgress={overallProgress}
            unlockedBadges={unlockedBadges}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'objectives' && <ObjectivesPage onNavigate={navigate} />}
        {currentPage === 'apperception' && (
          <ApperceptionPage
            onComplete={() => setProgress((p) => ({ ...p, apperceptionDone: true }))}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'materials' && (
          <MaterialsPage
            readModules={progress.materialsRead}
            onMarkModuleRead={handleMarkModuleRead}
            onInspectComponent={handleInspectComponent}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'lab3d' && (
          <Lab3DPage
            inspectedComponents={progress.inspectedComponents}
            onInspectComponent={handleInspectComponent}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'missions' && (
          <MissionsPage
            missionScores={progress.missionScores}
            onSaveMissionScore={handleSaveMissionScore}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'evaluation' && (
          <EvaluationPage
            answers={progress.evaluationAnswers}
            submitted={progress.evaluationSubmitted}
            onSelectAnswer={handleSelectEvaluationAnswer}
            onSubmitEvaluation={handleSubmitEvaluation}
            onResetEvaluation={handleResetEvaluation}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'results' && (
          <ResultsPage
            progress={progress}
            unlockedBadges={unlockedBadges}
            onUpdateReflection={handleUpdateReflection}
            onRestartLearning={handleRestartLearning}
            onNavigate={navigate}
          />
        )}
      </main>
    </div>
  );
}
