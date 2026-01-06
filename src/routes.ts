import { Router } from 'express';
import { spawn } from 'child_process';

const router = Router();

interface TestResult {
  total: number;
  passed: number;
  failed: number;
  duration: number;
  timestamp: string;
}

let latestResult: TestResult | null = null;
let history: TestResult[] = [];

router.post('/run-tests', async (req, res) => {
  try {
    const start = Date.now();
    // Run Jest tests in the backend directory
    const jestProcess = spawn('npx', ['jest', '--json', '--outputFile', 'test-results.json'], { cwd: __dirname + '/../' });

    let output = '';
    jestProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    jestProcess.stderr.on('data', (data) => {
      console.error(data.toString());
    });
    jestProcess.on('close', (code) => {
      const duration = Date.now() - start;
      try {
        const result = JSON.parse(output);
        const testResult: TestResult = {
          total: result.numTotalTests,
          passed: result.numPassedTests,
          failed: result.numFailedTests,
          duration,
          timestamp: new Date().toISOString()
        };
        latestResult = testResult;
        history.unshift(testResult);
        if (history.length > 5) history = history.slice(0, 5);
        res.json({ success: true, result: testResult });
      } catch (e) {
        res.status(500).json({ error: 'Failed to parse test results' });
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to run tests' });
  }
});

router.get('/test-results', (req, res) => {
  if (latestResult) {
    res.json(latestResult);
  } else {
    res.status(404).json({ error: 'No test results available' });
  }
});

router.get('/test-history', (req, res) => {
  res.json(history);
});

export default router;