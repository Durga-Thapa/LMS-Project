import { Role } from '../role.enum';

export interface RequestWithUser extends Request {
  user: {
    id: string;
    email: string;
    role: Role;
    [key: string]: any;
  };
}
