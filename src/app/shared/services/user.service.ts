import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UserService {
    private readonly _name = signal<string>('Carlos');

    readonly name = this._name.asReadonly();

    setName(name: string): void {
        this._name.set(name.trim());
    }
}
