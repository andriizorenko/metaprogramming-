import { runApiDemo, runRuntimeExamples } from './hw-types';

async function main(): Promise<void> {
  runRuntimeExamples();
  await runApiDemo();
}

main().catch((error: unknown) => {
  console.error('Unexpected error:', error);
});
