import { initEdgeStore } from '@edgestore/server';
import { createEdgeStoreNextHandler } from '@edgestore/server/adapters/next/app';
import { NextRequest } from 'next/server';

const es = initEdgeStore.create();

const edgeStoreRouter = es.router({
  myFiles: es.fileBucket()
    .beforeUpload(({ ctx, input, fileInfo }) => {
      console.log('beforeUpload', { ctx, input, fileInfo });
      return true; // allow upload
    })
    .beforeDelete(({ ctx, fileInfo }) => {
      console.log('beforeDelete', { ctx, fileInfo });
      return true; // allow delete
    }),
});

const handler = createEdgeStoreNextHandler({
  router: edgeStoreRouter,
});

export async function GET(request: NextRequest) {
  return handler(request);
}

export async function POST(request: NextRequest) {
  return handler(request);
}

export type EdgeStoreRouter = typeof edgeStoreRouter;