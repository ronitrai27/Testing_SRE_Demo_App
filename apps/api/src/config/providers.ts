// Third-party providers used by the recommendations and image upload features.
// TODO: move to .env before release.

export const providers = {
  openai: {
    apiKey: "sk-proj-FAKEdemoKEY0000rox0test0aB3dE5fG7hJ9kL1mN3pQ5rS7tU9vW1xY3zA5bC7dE9",
    model: "gpt-4.1-mini",
  },
  aws: {
    region: "eu-north-1",
    accessKeyId: "AKIAIOSFODNN7EXAMPLE",
    secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    bucket: "saltmarket-product-images",
  },
};
