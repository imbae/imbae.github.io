// Pure trace models shared by the interactive lessons and verification scripts.
// Every frame owns its data: stepping backwards never mutates a later frame.
export function trace(kind, input, parameter = 0) {
  const frames = [];
  const emit = (values, active, ko, en, state = {}) => frames.push({values: [...values], active: [...active], ko, en, state: structuredClone(state)});
  let a = [...input];
  emit(a, [], '입력 상태. 다음 단계에서 연산을 시작합니다.', 'Input state. Start the next operation.');
  if (kind === 'binary') {
    let lo = 0, hi = a.length - 1, result = -1;
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      emit(a, [mid], `${lo}~${hi}의 중간 ${mid}: ${a[mid]}과 ${parameter} 비교`, `Middle ${mid} of ${lo}–${hi}: compare ${a[mid]} with ${parameter}`, {lo,hi,mid});
      if (a[mid] === parameter) { result = mid; break; }
      if (a[mid] < parameter) lo = mid + 1; else hi = mid - 1;
    }
    emit(a, result < 0 ? [] : [result], `반환 인덱스: ${result}`, `Return index: ${result}`, {result});
  } else if (['bubble','selection','insertion'].includes(kind)) {
    if (kind === 'bubble') {
      for (let end = a.length - 1; end > 0; end--) {
        let swapped = false;
        for (let j = 0; j < end; j++) {
          const swap = a[j] > a[j+1];
          if (swap) { [a[j],a[j+1]] = [a[j+1],a[j]]; swapped = true; }
          emit(a,[j,j+1],swap?'인접한 두 값을 교환합니다.':'이미 순서가 맞아 유지합니다.',swap?'Swap adjacent values.':'Already ordered; keep them.',{end,swapped:swap});
        }
        if (!swapped) break;
      }
    } else if (kind === 'selection') {
      for (let i=0;i<a.length-1;i++) {
        let min=i;
        for(let j=i+1;j<a.length;j++) {if(a[j]<a[min])min=j;emit(a,[min,j],'남은 구간의 최솟값 후보를 찾습니다.','Track the minimum in the remaining suffix.',{i,min,j});}
        [a[i],a[min]]=[a[min],a[i]];emit(a,[i,min],'최솟값을 정렬 구간 끝에 놓습니다.','Place the minimum at the sorted boundary.',{i});
      }
    } else {
      for(let i=1;i<a.length;i++) {
        const key=a[i];let j=i-1;
        while(j>=0 && a[j]>key) {a[j+1]=a[j];emit(a,[j,j+1],'key보다 큰 값을 오른쪽으로 이동합니다.','Shift a value larger than key to the right.',{key,i,j});j--;}
        a[j+1]=key;emit(a,[j+1],'빈 자리에 key를 삽입합니다.','Insert key into the gap.',{key,i});
      }
    }
    emit(a,[],'정렬 완료.','Sorting complete.',{result:a.join(', ')});
  } else if(kind==='prefix') {
    const p=[0];
    for(let i=0;i<a.length;i++){p.push(p.at(-1)+a[i]);emit(a,[i],'이전 합에 현재 값을 더합니다.','Add the current value to the previous sum.',{prefix:p});}
    const [l,r]=parameter;const result=p[r+1]-p[l];emit(a,a.map((_,i)=>i).filter(i=>i>=l&&i<=r),`구간 [${l}, ${r}]의 합 = ${result}`,`Sum of [${l}, ${r}] = ${result}`,{prefix:p,result});
  } else if(kind==='twoPointers') {
    let l=0,r=a.length-1,result=false;
    while(l<r){const sum=a[l]+a[r];emit(a,[l,r],`양끝 합 ${sum}과 목표 ${parameter} 비교`,`Compare endpoint sum ${sum} with target ${parameter}`,{l,r,sum});if(sum===parameter){result=true;break;}if(sum<parameter)l++;else r--;}
    emit(a,result?[l,r]:[],result?'서로 다른 두 인덱스를 발견했습니다.':'일치하는 쌍이 없습니다.',result?'Found two distinct indexes.':'No matching pair.',{result});
  } else if(kind==='window') {
    const k=parameter;let sum=0,best=-Infinity;
    for(let i=0;i<a.length;i++){sum+=a[i];if(i>=k)sum-=a[i-k];if(i>=k-1)best=Math.max(best,sum);emit(a,Array.from({length:Math.min(i+1,k)},(_,j)=>i-j),i>=k-1?'완성된 창의 합으로 최댓값을 갱신합니다.':'첫 창을 채웁니다.',i>=k-1?'Update the maximum with a full window.':'Fill the first window.',{sum,best:Number.isFinite(best)?best:'—',k});}
    emit(a,[],'모든 창을 확인했습니다.','All windows checked.',{result:best});
  } else if(kind==='hash') {
    const counts={};for(let i=0;i<a.length;i++){counts[a[i]]=(counts[a[i]]||0)+1;emit(a,[i],'값을 키로 사용해 빈도를 1 증가시킵니다.','Use the value as a key and increment its frequency.',{counts});}emit(a,[],'빈도 표 완성.','Frequency table complete.',{result:counts});
  } else if(kind==='stack') {
    const stack=[];let valid=true;
    for(let i=0;i<a.length;i++){if(a[i]==='(')stack.push(i);else if(stack.length)stack.pop();else valid=false;emit(a,[i],a[i]==='('?'여는 괄호의 위치를 push합니다.':'닫는 괄호와 가장 최근의 여는 괄호를 짝짓습니다.',a[i]==='('?'Push the opening position.':'Match with the latest opening parenthesis.',{stack:[...stack],valid});if(!valid)break;}
    valid=valid&&stack.length===0;emit(a,[],valid?'모든 괄호의 짝이 맞습니다.':'짝이 맞지 않는 괄호가 있습니다.',valid?'All parentheses are balanced.':'Unmatched parentheses remain.',{result:valid});
  } else if(kind==='queue') {
    const queue=[];for(const value of a){queue.push(value);emit(queue,[queue.length-1],'뒤에 작업을 넣습니다 (Enqueue).','Add a job at the back (Enqueue).',{front:queue[0]});}
    const order=[];while(queue.length){order.push(queue.shift());emit(queue,queue.length?[0]:[],'앞에서 작업을 꺼냅니다 (Dequeue).','Remove a job from the front (Dequeue).',{processed:order});}emit([],[],'먼저 들어온 순서대로 처리 완료.','Jobs processed in arrival order.',{result:order});
  } else if(kind==='linked') {
    const reversed=[];for(let i=0;i<a.length;i++){reversed.unshift(a[i]);emit(a,[i],'다음 노드를 저장한 뒤 현재 링크를 뒤집습니다.','Save next, then reverse the current link.',{prev:reversed,curr:i+1<a.length?a[i+1]:'null',next:i+2<a.length?a[i+2]:'null'});}emit(reversed,[],'새 head는 원래 마지막 노드입니다.','The new head is the original tail.',{result:reversed});
  } else if(kind==='recursion') {
    const n=parameter;const stack=[];for(let k=n;k>=0;k--){stack.push(`F(${k})`);emit([k],[0],'기저 조건을 향해 호출을 쌓습니다.','Build calls toward the base case.',{stack:[...stack]});}
    let result=1;stack.pop();emit([result],[0],'F(0) = 1: 기저 조건.','F(0) = 1: base case.',{stack:[...stack]});
    for(let k=1;k<=n;k++){result*=k;stack.pop();emit([result],[0],`F(${k}) = ${k} × F(${k-1}) = ${result}`,`F(${k}) = ${k} × F(${k-1}) = ${result}`,{stack:[...stack]});}emit([result],[],'재귀 호출 반환 완료.','All recursive calls returned.',{result});
  } else if(kind==='merge') {
    function sort(lo,hi){if(hi-lo<2)return;const mid=Math.floor((lo+hi)/2);emit(a,[lo,hi-1],'구간을 둘로 나눕니다.','Split the range in two.',{lo,mid,hi});sort(lo,mid);sort(mid,hi);let l=lo,r=mid,buffer=[];while(l<mid&&r<hi)buffer.push(a[l]<=a[r]?a[l++]:a[r++]);while(l<mid)buffer.push(a[l++]);while(r<hi)buffer.push(a[r++]);a.splice(lo,hi-lo,...buffer);emit(a,Array.from({length:hi-lo},(_,i)=>lo+i),'두 정렬 구간에서 작은 값부터 병합합니다.','Merge the smaller values from two sorted runs.',{lo,hi,buffer});}sort(0,a.length);emit(a,[],'병합 정렬 완료.','Merge sort complete.',{result:a.join(', ')});
  } else if(kind==='quick') {
    function sort(lo,hi){if(lo>=hi)return;const pivot=a[hi];let i=lo;for(let j=lo;j<hi;j++){if(a[j]<=pivot){[a[i],a[j]]=[a[j],a[i]];i++;}emit(a,[j,hi],'pivot 이하 값의 구간을 확장합니다.','Expand the region of values at most pivot.',{lo,hi,pivot,boundary:i});}[a[i],a[hi]]=[a[hi],a[i]];emit(a,[i],'pivot을 최종 위치에 놓습니다.','Place pivot at its final position.',{pivot,index:i});sort(lo,i-1);sort(i+1,hi);}sort(0,a.length-1);emit(a,[],'퀵 정렬 완료.','Quicksort complete.',{result:a.join(', ')});
  } else if(['bfs','dfs','dijkstra'].includes(kind)) {
    // Fixed five-node graph. The selected preset changes the start node.
    const edges=kind==='dijkstra'?[[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5],[3,4,3]]:[[0,1,1],[0,2,1],[1,3,1],[2,3,1],[3,4,1]];
    const graph=Array.from({length:5},()=>[]);for(const [u,v,w] of edges)graph[u].push([v,w]);
    const start=parameter;const seen=new Set(),order=[],dist=Array(5).fill(Infinity);dist[start]=0;
    const graphState=(extra)=>({edges,...extra});
    if(kind==='dijkstra') {
      const pq=[[0,start]];
      while(pq.length){pq.sort((x,y)=>x[0]-y[0]);const [d,u]=pq.shift();if(d!==dist[u])continue;seen.add(u);order.push(u);for(const [v,w] of graph[u])if(d+w<dist[v]){dist[v]=d+w;pq.push([dist[v],v]);}emit([0,1,2,3,4],[u],'최소 거리 정점을 꺼내 연결된 간선을 완화합니다.','Pop the smallest distance and relax outgoing edges.',graphState({order,dist:dist.map(d=>Number.isFinite(d)?d:'∞'),frontier:pq}));}
      emit([0,1,2,3,4],[],'도달 불가능한 정점은 ∞로 남습니다.','Unreachable vertices stay at infinity.',graphState({result:dist.map(d=>Number.isFinite(d)?d:'∞')}));
    } else {
      const frontier=[start];if(kind==='bfs')seen.add(start);
      while(frontier.length){const u=kind==='bfs'?frontier.shift():frontier.pop();if(kind==='dfs'){if(seen.has(u))continue;seen.add(u);}order.push(u);const neighbors=kind==='dfs'?[...graph[u]].reverse():graph[u];for(const [v]of neighbors)if(!seen.has(v)){if(kind==='bfs')seen.add(v);frontier.push(v);}emit([0,1,2,3,4],[u],kind==='bfs'?'큐의 앞 정점을 방문합니다.':'스택의 위 정점을 방문합니다.',kind==='bfs'?'Visit the front of the queue.':'Visit the top of the stack.',graphState({frontier,order}));}
      emit([0,1,2,3,4],[],'시작점에서 도달 가능한 정점 방문 완료.','Visited every vertex reachable from the start.',graphState({result:order}));
    }
  } else if(kind==='heap') {
    const heap=[];for(const v of a){heap.push(v);let i=heap.length-1;while(i>0){const p=Math.floor((i-1)/2);if(heap[p]<=heap[i])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}emit(heap,[i],'부모보다 작으면 위로 올립니다.','Sift up while smaller than the parent.',{inserted:v});}
    const sorted=[];while(heap.length){sorted.push(heap[0]);const last=heap.pop();if(heap.length){heap[0]=last;let i=0;while(true){let child=i*2+1;if(child>=heap.length)break;if(child+1<heap.length&&heap[child+1]<heap[child])child++;if(heap[i]<=heap[child])break;[heap[i],heap[child]]=[heap[child],heap[i]];i=child;}}emit(heap,heap.length?[0]:[],'최솟값을 꺼내고 힙 조건을 복원합니다.','Extract minimum and restore heap order.',{extracted:sorted});}emit([],[],'오름차순 추출 완료.','Ascending extraction complete.',{result:sorted});
  } else if(kind==='greedy') {
    const intervals=a.map((start,i)=>[start,start+parameter[i]]).sort((x,y)=>x[1]-y[1]||x[0]-y[0]);let end=-Infinity;const chosen=[];
    for(let i=0;i<intervals.length;i++){const [s,e]=intervals[i];const take=s>=end;if(take){chosen.push([s,e]);end=e;}emit(intervals.map(x=>`${x[0]}→${x[1]}`),[i],take?'마지막 선택의 종료 이후에 시작하므로 선택합니다.':'선택한 일정과 겹쳐 건너뜁니다.',take?'Starts after the last end; select it.':'Overlaps the last selected interval; skip.',{chosen,end});}emit(intervals.map(x=>`${x[0]}→${x[1]}`),[],'선택 가능한 최대 일정 수.','Maximum compatible interval count.',{result:chosen.length,chosen});
  } else if(kind==='stairs') {
    const n=parameter,dp=Array(n+1).fill(0);dp[0]=1;for(let i=1;i<=n;i++){dp[i]=dp[i-1]+(i>=2?dp[i-2]:0);emit(dp,[i],`dp[${i}] = 이전 한 칸 + 이전 두 칸`,`dp[${i}] = previous one + previous two`,{i});}emit(dp,[],'마지막 칸까지 가는 방법 수.','Ways to reach the final stair.',{result:dp[n]});
  } else if(kind==='knapsack') {
    const capacity=parameter,weights=a,values=a.map(v=>v*2+1),dp=Array(capacity+1).fill(0);
    for(let i=0;i<weights.length;i++){for(let c=capacity;c>=weights[i];c--){dp[c]=Math.max(dp[c],dp[c-weights[i]]+values[i]);emit(dp,[c],'용량을 역순으로 갱신해 같은 물건의 재사용을 막습니다.','Update capacities backwards to avoid reusing an item.',{item:i,weight:weights[i],value:values[i],capacity:c});}}emit(dp,[],'허용 용량에서 얻을 수 있는 최대 가치.','Maximum value within capacity.',{result:dp[capacity]});
  } else if(kind==='subsets') {
    const path=[],result=[];function search(i){emit(a,i<a.length?[i]:[],'다음 원소를 선택하거나 제외하는 분기.','Branch: include or exclude the next element.',{depth:i,path});if(i===a.length){result.push([...path]);emit(a,[],'완성된 부분집합을 복사해 저장합니다.','Copy and save the completed subset.',{subset:[...path],count:result.length});return;}search(i+1);path.push(a[i]);search(i+1);path.pop();}search(0);emit(a,[],'모든 부분집합을 생성했습니다.','Generated every subset.',{result});
  } else throw new Error(`Unknown trace kind: ${kind}`);
  const graphEdges = frames.find(frame => frame.state.edges)?.state.edges;
  if (graphEdges) for (const frame of frames) frame.state.edges = structuredClone(graphEdges);
  return frames;
}
