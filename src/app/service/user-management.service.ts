import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface User {
    id?: number;
    username: string;
    email: string;
    jobRole: 'tech' | 'id' | 'gd' | 'qa';
}

@Injectable({
    providedIn: 'root'
})
export class UserManagementService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/users';

    // Get all users
    getUsers(): Observable<User[]> {
        return this.http.get<User[]>(this.apiUrl).pipe(
            catchError(this.handleError)
        );
    }

    // Get a single user by ID
    getUser(id: number): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
            catchError(this.handleError)
        );
    }

    // Add a new user
    addUser(user: User): Observable<User> {
        return this.http.post<User>(this.apiUrl, user).pipe(
            catchError(this.handleError)
        );
    }

    // Update an existing user
    updateUser(user: User): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/${user.id}`, user).pipe(
            catchError(this.handleError)
        );
    }

    // Delete a user
    deleteUser(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
            catchError(this.handleError)
        );
    }

    private handleError(error: HttpErrorResponse): Observable<never> {
        console.error('An error occurred:', error.error);
        return throwError(() => new Error('Something bad happened; please try again later.'));
    }
}
