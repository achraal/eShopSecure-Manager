import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-order-details',
  standalone: false,
  styleUrl: './order-details.css',
  templateUrl: './order-details.html',
})
export class OrderDetails implements OnInit {
  orderId: string;
  orderDetails = signal<any>(null);

  constructor(private route: ActivatedRoute, private http: HttpClient) {
    this.orderId = this.route.snapshot.params['id'];
  }

  ngOnInit() {
    this.http.get<any>("http://localhost:8088/api/orders/" + this.orderId).subscribe({
      next: order => {
        this.orderDetails.set(order);
      },
      error: err => {
        console.log(err);
      }
    });
  }

  protected getTotal(orderDetails: any): number {
    let total = 0;
    orderDetails?.productItems?.forEach((pi: any) => {
      total += pi.price * pi.quantity;
    });
    return total;
  }
}
