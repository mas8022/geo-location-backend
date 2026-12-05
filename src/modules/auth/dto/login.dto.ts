import { Matches } from 'class-validator';

export class LoginDto {
  @Matches(/^09\d{9}$/, {
    message: 'شماره موبایل باید مثل 09121234567 باشد',
  })
  phone!: string;
}
