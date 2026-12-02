import { join, relative } from "node:path";
import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { documentationVersions } from "./lib/documentation-context";

const root = process.cwd();
const { contexts } = documentationVersions;
const members = new Map<string, string>(
  contexts.flatMap((context) =>
    context.registry.documents.map(
      ({ file, id }: { file: string; id: string }) =>
        [
          relative(root, join(context.snapshotRoot, file)).replaceAll("\\", "/"),
          `${context.id}/${id}`,
        ] as const,
    ),
  ),
);

const id = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const articleFields = {
  id,
  route: z.string().regex(/^\/(?:docs(?:\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*)+|changelog)\/$/),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1),
  order: z.number().int().nonnegative(),
  sourcePath: z.string().regex(/^(?:[\w.-]+\/)*[\w-]+\.md$/),
  sourceRevision: z.string().regex(/^[a-f0-9]{40}$/),
  frameworkVersion: z.string().min(1),
  releaseStatus: z.string().min(1),
};

const docs = defineCollection({
  loader: glob({
    base: ".",
    pattern: [...members.keys()],
    generateId: ({ entry }) => {
      const id = members.get(entry);
      if (!id) throw new Error(`Unregistered documentation file ${entry}.`);
      return id;
    },
  }),
  schema: z.discriminatedUnion("kind", [
    z.strictObject({
      ...articleFields,
      kind: z.literal("component"),
      group: z.string().trim().min(1),
      componentId: id,
      optional: z.boolean(),
    }),
    z.strictObject({
      ...articleFields,
      kind: z.enum(["catalog", "guide", "changelog"]),
    }),
  ]),
});

export const collections = { docs };
