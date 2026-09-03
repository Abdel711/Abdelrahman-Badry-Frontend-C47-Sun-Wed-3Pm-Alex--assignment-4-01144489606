export interface ICommentUser {
  _id: string;
  name: string;
  photo?: string;
}

export interface IComment {
  _id: string;
  content: string;
  commentCreator: ICommentUser;
  createdAt?: string;
}