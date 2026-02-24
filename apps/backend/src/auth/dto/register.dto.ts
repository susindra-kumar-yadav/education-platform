export class RegisterDto {
  email: string;
  password: string;
  name: string;
  role?: 'student' | 'teacher' | 'admin';
}
