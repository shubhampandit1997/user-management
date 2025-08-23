import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserManagementComponent } from './user-management/user-management.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, UserManagementComponent],
  template: `    
    <app-user-management></app-user-management> 
  `,
})
export class AppComponent { }
