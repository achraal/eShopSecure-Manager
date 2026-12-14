import { Component, OnInit, inject } from '@angular/core';
import Keycloak, { KeycloakProfile } from 'keycloak-js';

@Component({
  selector: 'app-root',
  standalone: false,
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  public readonly keycloak = inject(Keycloak);
  public profile?: KeycloakProfile;

  async ngOnInit(): Promise<void> {
    if (this.keycloak.authenticated) {
      this.profile = await this.keycloak.loadUserProfile();
    }
  }

  protected async handleLogout(): Promise<void> {
    await this.keycloak.logout({
      redirectUri: window.location.origin,
    });
  }

  protected async handleLogin(): Promise<void> {
    await this.keycloak.login({
      redirectUri: window.location.origin,
    });
  }

  protected hasRole(role: string): boolean {
    if (!this.keycloak.authenticated) {
      return false;
    }
    return this.keycloak.hasRealmRole(role) || this.keycloak.hasResourceRole(role);
  }

}
