import { ApiClient } from './ApiClient';
import type { NewPost } from '@helpers/dataFactory';

export type Post = NewPost & {
  id: number;
};

/** Example resource client for https://jsonplaceholder.typicode.com/posts */
export class PostsApi extends ApiClient {
  list(): Promise<Post[]> {
    return this.get<Post[]>('/posts');
  }

  getById(id: number): Promise<Post> {
    return this.get<Post>(`/posts/${id}`);
  }

  listByUser(userId: number): Promise<Post[]> {
    return this.get<Post[]>('/posts', 200, { params: { userId } });
  }

  create(post: NewPost): Promise<Post> {
    return this.post<Post>('/posts', post);
  }

  update(id: number, post: NewPost): Promise<Post> {
    return this.put<Post>(`/posts/${id}`, { id, ...post });
  }

  remove(id: number): Promise<void> {
    return this.delete(`/posts/${id}`);
  }
}
