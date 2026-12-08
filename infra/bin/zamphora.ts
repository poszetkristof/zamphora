import { App } from "aws-cdk-lib"

const ENV_NAMES = ["prod", "dev"] as const
type EnvName = (typeof ENV_NAMES)[number]

// Everything that serves a request runs in Frankfurt. Only the CloudFront alarms go elsewhere.
const REGION = "eu-central-1"

export type ZamphoraEnv = {
  name: EnvName
  region: typeof REGION
  account: string | undefined
}

function isEnvName(value: unknown): value is EnvName {
  return ENV_NAMES.some((name) => name === value)
}

/** The environment comes from the command line: cdk deploy -c env=dev. */
export function createApp(app: App = new App()): { app: App; env: ZamphoraEnv } {
  const name: unknown = app.node.tryGetContext("env")
  if (!isEnvName(name)) {
    throw new Error(`Set the environment with -c env=prod or -c env=dev. Got: ${String(name)}`)
  }
  const env: ZamphoraEnv = { name, region: REGION, account: process.env.CDK_DEFAULT_ACCOUNT }
  // One stack per deployable unit goes here. Each gets `env`, and any value from an earlier
  // stack as a property, never as a CloudFormation export, so `cdk deploy --all` keeps working.
  return { app, env }
}

if (import.meta.main) {
  createApp()
}
