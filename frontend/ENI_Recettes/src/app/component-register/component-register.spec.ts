import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRegister } from './component-register';

describe('ComponentRegister', () => {
  let component: ComponentRegister;
  let fixture: ComponentFixture<ComponentRegister>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComponentRegister],
    }).compileComponents();

    fixture = TestBed.createComponent(ComponentRegister);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
