import { awscdk, javascript } from 'projen';
import { PullRequestLintTrigger } from 'projen/lib/github';
import { ArrowParens, TrailingComma } from 'projen/lib/javascript';

const project = new awscdk.AwsCdkConstructLibrary({
  author: 'rehanvdm',
  authorAddress: 'rehan.vdm+github-tailscale-lambda-proxy@gmail.com',
  cdkVersion: '2.225.0',
  constructsVersion: '10.5.1',
  defaultReleaseBranch: 'main',
  jsiiVersion: '~7.1.0',
  // jsii brings its own TypeScript 7 compiler. ts-node, ts-jest and eslint do not support TypeScript 7 yet.
  typescriptVersion: '~6.0.0',
  name: 'tailscale-lambda-proxy',
  packageManager: javascript.NodePackageManager.NPM,
  projenrcTs: true,
  repositoryUrl: 'https://github.com/rehanvdm/tailscale-lambda-proxy.git',
  prettierOptions: {
    settings: {
      printWidth: 120,
      useTabs: false,
      tabWidth: 2,
      semi: true,
      singleQuote: true,
      bracketSpacing: true,
      trailingComma: TrailingComma.ES5,
      arrowParens: ArrowParens.ALWAYS,
    },
  },
  pullRequestTemplate: false,
  githubOptions: {
    pullRequestLintOptions: {
      // GitHub blocks the default, pull_request_target, on public repos.
      trigger: PullRequestLintTrigger.PULL_REQUEST,
      semanticTitleOptions: {
        types: ['feat', 'fix', 'docs', 'ci', 'chore'],
      },
    },
  },
  workflowNodeVersion: '24',
  deps: ['tailscale-lambda-extension'],
  peerDeps: ['tailscale-lambda-extension'],
  // description: undefined,  /* The description is just a string that helps people understand the purpose of the package. */
  devDeps: ['husky'], /* Build dependencies for this module. */
  bundledDeps: ['@types/aws-lambda', '@aws-lambda-powertools/metrics', 'socks-proxy-agent', '@aws-sdk/client-lambda'],
  npmTrustedPublishing: true,
  publishToPypi: {
    distName: 'tailscale_lambda_proxy',
    module: 'tailscale_lambda_proxy',
  },
});

project.package.addEngine('node', '~24.*');
project.package.addEngine('npm', '~11.*');

// Only run husky if not in CI, in the post install script
project.package.setScript('prepare', 'if [ "$CI" = "true" ]; then echo "CI detected, not running husky"; else husky; fi');

project.gitignore.addPatterns('.idea');
project.gitignore.addPatterns('*.js');
project.gitignore.addPatterns('*.d.ts');
project.gitignore.addPatterns('*.DS_Store');

project.bundler.addBundle('./src/lambda/tailscale-proxy/', {
  platform: 'node',
  target: 'node24',
  sourcemap: true,
});
project.postCompileTask.exec('cp assets/lambda/tailscale-proxy/index.js lib/lambda/tailscale-proxy/index.js');
project.postCompileTask.exec('cp assets/lambda/tailscale-proxy/index.js lib/lambda/tailscale-proxy/index.js.map');

project.bundler.addBundle('./src/lambda/proxy-warmer/', {
  platform: 'node',
  target: 'node24',
  sourcemap: true,
});
project.postCompileTask.exec('cp assets/lambda/proxy-warmer/index.js lib/lambda/proxy-warmer/index.js');
project.postCompileTask.exec('cp assets/lambda/proxy-warmer/index.js lib/lambda/proxy-warmer/index.js.map');

project.synth();
