import { supabase } from "@/integrations/supabase/client";

interface MongoDBOptions {
  pipeline?: Record<string, unknown>[];
}

interface MongoDBResponse<T = unknown> {
  success: boolean;
  data: T;
  error?: string;
}

export const mongodb = {
  async find<T = unknown>(
    collection: string,
    filter: Record<string, unknown> = {}
  ): Promise<MongoDBResponse<T[]>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'find', collection, filter }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async findOne<T = unknown>(
    collection: string,
    filter: Record<string, unknown>
  ): Promise<MongoDBResponse<T | null>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'findOne', collection, filter }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async insertOne<T = unknown>(
    collection: string,
    document: Record<string, unknown>
  ): Promise<MongoDBResponse<T>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'insertOne', collection, data: document }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async insertMany<T = unknown>(
    collection: string,
    documents: Record<string, unknown>[]
  ): Promise<MongoDBResponse<T>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'insertMany', collection, data: documents }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async updateOne<T = unknown>(
    collection: string,
    filter: Record<string, unknown>,
    update: Record<string, unknown>
  ): Promise<MongoDBResponse<T>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'updateOne', collection, filter, data: update }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async updateMany<T = unknown>(
    collection: string,
    filter: Record<string, unknown>,
    update: Record<string, unknown>
  ): Promise<MongoDBResponse<T>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'updateMany', collection, filter, data: update }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async deleteOne<T = unknown>(
    collection: string,
    filter: Record<string, unknown>
  ): Promise<MongoDBResponse<T>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'deleteOne', collection, filter }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async deleteMany<T = unknown>(
    collection: string,
    filter: Record<string, unknown>
  ): Promise<MongoDBResponse<T>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'deleteMany', collection, filter }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async count(
    collection: string,
    filter: Record<string, unknown> = {}
  ): Promise<MongoDBResponse<number>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'count', collection, filter }
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async aggregate<T = unknown>(
    collection: string,
    pipeline: Record<string, unknown>[]
  ): Promise<MongoDBResponse<T[]>> {
    const { data, error } = await supabase.functions.invoke('mongodb', {
      body: { action: 'aggregate', collection, options: { pipeline } }
    });
    if (error) throw new Error(error.message);
    return data;
  }
};
