import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-products',
  standalone: false,
  styleUrl: './products.css',
  templateUrl: './products.html',
})
export class Products implements OnInit {
  private http = inject(HttpClient);
  public products = signal<any[]>([]);

  ngOnInit() {
    this.http.get<any[]>('http://localhost:8087/api/products').subscribe({
      next: (data) => {
        this.products.set(data);
      },
      error: (err) => {
        console.error('Erreur HTTP :', err);
      },
    });
  }
}
