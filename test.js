

console.log("mohamedsaeed889 2")
const number=function (A, B) {return A * B;}
console.log(number(100,5));
 array=["mohamed","saeed",1025]
 
console.log(array);
const numbers=(x)=>{
return  x*x;
}
console.log(numbers(5));
console.log(array[0]);
const fun=(a)=> a+1;
console.log(fun(15))
console.log (array.length)
array.push(1000);
console.log(array)
  const num=[10,20,5,3,9,30,60];
const oper=num.map(p=>p*2)
const ages=[12,10,60,18,15,27]
    const filterages=ages.filter(a=>a >=18)
console.log(oper);
console.log(filterages)
const users=[
    {id:1,name:"moahemd"},
    {id:2,name:"ahmed"},
    {id:5,first: "ali",last:"saeed"}
]
console.log(users)
const check=users.find(user=>user.first)

console.log(check)



console.log("heelos");
console.log("ali");
console.log(typeof "moahemd");
console.log(typeof 10)
console.log("moahemdsaeed")
console.log("moahemd")
console.log(10)
let x=20;
x=x*2;
console.log(x);
console.log(x*3);
console.log("ali")
console.log(x/2)
    for(let i=0;i<=5;i++){
console.log(i);

    }
    array=[10,20];
      array.push(50)
      array.push("mohamed")
    console.log(array[2])
  
    console.log("barcelona")

    let  player= {
        name: "mohamed",
        age:21,
        number:10

    };
    console.log(player.name)
    console.log(player.age)
    let players=[
    {name:"ali",age:25,},
        {name:"mahmoud",age:22}

    ];
    console.log(players[0].name)
    console.log(players.includes("ali"))

     let iseven =function(a){
        if(a%2==0)
            return true
        else 
            return false

     }
    console.log(iseven(5));

    let numbers2 = [12, 5, 20, 8, 15, 3];
console.log(numbers2.length)
console.log(numbers2[(numbers2.length)-1])
console.log(numbers2.includes(20))





let max=function (array){
let maxnum=array[0];
for(let i=1;i<array.length;i++){
    if(array[i]>maxnum)
       maxnum=array[i]
}
return maxnum}
let number4 = [12, 54, 7, 89, 23, 56];
console.log(max(number4))

let counteven=function(array){
let count =0;
for(let i=0;i<array.length;i++){
    if(array[i]%2==0)
        count++;

            }
            return count
}
console.log(counteven(number4))

let number5 = [4, 15, 8, 22, 3, 17, 9];

let result = number5.filter(function(num) {
    return num > 10;  });
console.log(result);

let result2 =number5.map(function(num){  return num*5});
console.log(result2);
console.log("mohamed")