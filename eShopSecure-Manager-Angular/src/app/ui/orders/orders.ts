import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {Router} from '@angular/router';

@Component({
  selector: 'app-orders',
  standalone: false,
  styleUrl: './orders.css',
  templateUrl: './orders.html',
})
export class Orders implements OnInit {
  public orders = signal<any[]>([]);

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit() {
    this.http.get<any[]>("http://localhost:8088/api/orders").subscribe({
      next: orders => {
        this.orders.set(orders);
      },
      error: err => {
        console.log(err);
      }
    });
  }

  protected getOrderDetails(o: any) {
    this.router.navigateByUrl("/order-details/" + o.id);
  }
}
