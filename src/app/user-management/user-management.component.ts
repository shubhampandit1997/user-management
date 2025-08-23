import { ChangeDetectionStrategy, Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { UserManagementService, User } from '../service/user-management.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserManagementComponent implements OnInit {

  isLoggedIn = signal(false);
  loginError = signal(false);
  users = signal<User[]>([]);
  showForm = signal(false);
  isEditMode = signal(false);
  selectedUser = signal<User | null>(null);

  private fb = inject(FormBuilder);
  private userService = inject(UserManagementService);

  loginForm: FormGroup;
  userForm: FormGroup;

  constructor() {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.userForm = this.fb.group({
      id: [null],
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      jobRole: ['tech', Validators.required]
    });
  }

  ngOnInit(): void {
    const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (loggedIn) {
      this.isLoggedIn.set(true);
      this.fetchUsers();
    }
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      const { username, password } = this.loginForm.value;
      if (username && password) {
        this.isLoggedIn.set(true);
        localStorage.setItem('isLoggedIn', 'true');
        this.fetchUsers();
        this.loginError.set(false);
      } else {
        this.loginError.set(true);
      }
    } else {
      this.loginError.set(true);
    }
  }

  logout(): void {
    this.isLoggedIn.set(false);
    localStorage.removeItem('isLoggedIn');
    this.users.set([]);
    this.showForm.set(false);
    this.isEditMode.set(false);
    this.selectedUser.set(null);
  }

  fetchUsers(): void {
    this.userService.getUsers().subscribe({
      next: (data) => this.users.set(data),
      error: (err) => this.handleError(err)
    });
  }

  openForm(): void {
    this.isEditMode.set(false);
    this.userForm.reset({ jobRole: 'tech' });
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.userForm.reset();
  }

  editUser(user: User): void {
    this.isEditMode.set(true);
    this.selectedUser.set(user);
    this.userForm.patchValue(user);
    this.showForm.set(true);
  }

  onFormSubmit(): void {
    if (this.userForm.valid) {
      const user: User = this.userForm.value;
      if (this.isEditMode() && user.id) {
        this.userService.updateUser(user).subscribe({
          next: () => {
            this.fetchUsers();
            this.closeForm();
          },
          error: (err) => this.handleError(err)
        });
      } else {
        delete user.id;
        this.userService.addUser(user).subscribe({
          next: () => {
            this.fetchUsers();
            this.closeForm();
          },
          error: (err) => this.handleError(err)
        });
      }
    }
  }

  deleteUser(userId: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(userId).subscribe({
        next: () => this.fetchUsers(),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('An error occurred:', error.error);
    return throwError(() => new Error('Something bad happened; please try again later.'));
  }
}
