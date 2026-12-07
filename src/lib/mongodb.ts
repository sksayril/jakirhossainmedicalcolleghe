import { MongoClient, Db, Collection, Document } from 'mongodb';

const DEFAULT_URI =
  'mongodb+srv://globespotmlm:globespotmlm@cluster0.qwwrkho.mongodb.net/jakirhossiandata';
const uri = process.env.MONGODB_URI || DEFAULT_URI;
const dbName = process.env.MONGODB_DB || 'jakirhossiandata';

const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 10000,
};

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

async function getClient(): Promise<MongoClient> {
  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect().catch((err) => {
      global._mongoClientPromise = undefined;
      throw err;
    });
  }
  return global._mongoClientPromise;
}

const clientPromise = {
  then: (...args: Parameters<Promise<MongoClient>['then']>) =>
    getClient().then(...args),
};

export default clientPromise;

export async function getDatabase(): Promise<Db> {
  const connectedClient = await getClient();
  return connectedClient.db(dbName);
}

export async function getCollection<T extends Document = Document>(
  name: string
): Promise<Collection<T>> {
  const db = await getDatabase();
  return db.collection<T>(name);
}


