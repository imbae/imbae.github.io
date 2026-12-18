// Pure, deterministic teaching models. No network or C# execution in the browser.
export const models = {
  buffering: { kind:'queue', inputs:[['arrival',6,0,30],['service',3,0,30],['capacity',8,1,100]] },
  threads: { kind:'queue', inputs:[['arrival',6,0,30],['service',3,0,30],['capacity',8,1,100]] },
  'xaml-ui': { kind:'queue', inputs:[['arrival',10,0,30],['service',3,0,30],['capacity',12,1,100]] },
  'time-and-timers': { kind:'timer', inputs:[['work',30,0,1000],['period',100,1,2000]] },
  async: { kind:'deadline', inputs:[['duration',120,0,1000],['deadline',100,1,1000]] },
  'request-lifecycle': { kind:'deadline', inputs:[['duration',120,0,1000],['deadline',100,1,1000]] },
  'binary-protocols': { kind:'frame', inputs:[['length',8,0,1024],['received',5,0,1030]] },
  'transport-selection': { kind:'frame', inputs:[['length',8,0,1024],['received',5,0,1030]] },
  'serial-communication': { kind:'frame', inputs:[['length',8,0,1024],['received',5,0,1030]] },
  'tcp-communication': { kind:'frame', inputs:[['length',8,0,1024],['received',5,0,1030]] },
  'udp-communication': { kind:'frame', inputs:[['length',8,0,1024],['received',5,0,1030]] },
  'resource-lifetimes': { kind:'memory', inputs:[['width',1920,1,4096],['height',1080,1,2160],['frames',8,1,60]] },
  'video-decoding': { kind:'pts', inputs:[['pts',9000,0,900000],['clock',90000,1,90000]] },
  'klv-misb': { kind:'age', inputs:[['video',150,0,1000],['metadata',100,0,1000],['maxAge',80,0,500]] },
  'geometry-survey': { kind:'spacing', inputs:[['footprint',100,1,500],['overlap',70,0,99],['distance',1000,1,5000]] },
  gnss: { kind:'gnss', inputs:[['raw',4807.038,0,9000,0.001]] },
  'computer-vision': { kind:'letterbox', inputs:[['modelY',200,0,640]] },
  'preprocessing-evaluation': { kind:'metrics', inputs:[['tp',8,0,100],['fp',2,0,100],['fn',4,0,100]] },
  'devices-os': { kind:'deadzone', inputs:[['axis',0.55,-1,1,0.01],['zone',0.1,0,0.9,0.01]] },
  visualization: { kind:'spike', inputs:[['peak',100,0,1000],['samples',4,1,100]] },
  rag: { kind:'cosine', inputs:[['x',1,-10,10],['y',0,-10,10]] },
};
export const labels = {
  arrival:['입력/틱','Arrivals/tick'],service:['처리/틱','Service/tick'],capacity:['큐 용량','Queue capacity'],work:['작업 시간(ms)','Work (ms)'],period:['대기 간격(ms)','Delay (ms)'],duration:['완료 시각(ms)','Completion (ms)'],deadline:['마감 시각(ms)','Deadline (ms)'],length:['본문 길이','Payload length'],received:['받은 바이트(헤더 포함)','Received bytes (including header)'],width:['가로 픽셀','Width'],height:['세로 픽셀','Height'],frames:['보관 프레임 수','Retained frames'],pts:['PTS','PTS'],clock:['초당 tick','Ticks/second'],video:['영상 시각(ms)','Video time (ms)'],metadata:['메타데이터 시각(ms)','Metadata time (ms)'],maxAge:['최대 나이(ms)','Maximum age (ms)'],footprint:['촬영 폭(m)','Footprint (m)'],overlap:['중복도(%)','Overlap (%)'],distance:['구간 폭(m)','Survey width (m)'],raw:['NMEA 위도 ddmm.mmm','NMEA latitude ddmm.mmm'],modelY:['모델 Y 좌표','Model Y coordinate'],tp:['참 양성 TP','True positives'],fp:['거짓 양성 FP','False positives'],fn:['거짓 음성 FN','False negatives'],axis:['정규화 축 입력','Normalized axis'],zone:['중립 영역','Dead zone'],peak:['피크 크기','Spike size'],samples:['버킷 표본 수','Bucket samples'],x:['후보 벡터 X','Candidate X'],y:['후보 벡터 Y','Candidate Y'],
};
export const resultLabels = {
  tick:['틱','Tick'],depth:['남은 큐','Remaining queue'],processed:['처리 수','Processed'],dropped:['누적 폐기','Cumulative drops'],startMs:['시작(ms)','Start (ms)'],targetMs:['기준(ms)','Target (ms)'],driftMs:['지연(ms)','Drift (ms)'],completionMs:['완료(ms)','Completion (ms)'],deadlineMs:['마감(ms)','Deadline (ms)'],status:['판정','Status'],executedMayStillBeTrue:['실행 여부 불확정','Execution may still occur'],header:['헤더 크기','Header bytes'],total:['전체 길이','Total bytes'],received:['수신 길이','Received bytes'],missing:['부족 바이트','Missing bytes'],extra:['초과 바이트','Surplus bytes'],bytesPerFrame:['프레임당 바이트','Bytes/frame'],retainedMiB:['보관 메모리(MiB)','Retained MiB'],seconds:['초','Seconds'],ageMs:['나이(ms)','Age (ms)'],spacingM:['간격(m)','Spacing (m)'],passes:['측선 수','Passes'],degrees:['도','Degrees'],minutes:['분','Minutes'],decimalDegrees:['십진 도','Decimal degrees'],scale:['배율','Scale'],paddingY:['세로 여백','Vertical padding'],originalY:['원본 Y','Original Y'],inImage:['영상 내부','Inside image'],precision:['정밀도','Precision'],recall:['재현율','Recall'],output:['축 출력','Axis output'],mean:['평균','Mean'],min:['최솟값','Minimum'],max:['최댓값','Maximum'],cosineToQuery1_0:['질의 [1,0]과 유사도','Cosine to query [1,0]'],
};
export function simulate(kind, v) {
  if (Object.values(v).some(x => !Number.isFinite(x))) throw new Error('finite');
  switch(kind) {
    case 'queue': {
      let depth=0, dropped=0;
      return Array.from({length:6},(_,i)=>{
        const incoming=depth+v.arrival;
        dropped+=Math.max(0,incoming-v.capacity);
        const accepted=Math.min(v.capacity,incoming);
        const processed=Math.min(accepted,v.service);
        depth=accepted-processed;
        return {tick:i+1,depth,processed,dropped};
      });
    }
    case 'timer': return Array.from({length:4},(_,i)=>({tick:i+1,startMs:i*(v.period+v.work),targetMs:i*v.period,driftMs:i*v.work}));
    case 'deadline': return [{completionMs:v.duration,deadlineMs:v.deadline,status:v.duration<v.deadline?'completed':v.duration===v.deadline?'race':'timeout',executedMayStillBeTrue:v.duration>=v.deadline}];
    case 'frame': return [{header:3,total:3+v.length,received:v.received,missing:Math.max(0,3+v.length-v.received),extra:Math.max(0,v.received-3-v.length)}];
    case 'memory': return [{bytesPerFrame:v.width*v.height*4,retainedMiB:v.width*v.height*4*v.frames/1048576}];
    case 'pts': if(v.clock<=0) throw new Error('clock'); return [{seconds:v.pts/v.clock}];
    case 'age': return [{ageMs:v.video-v.metadata,status:v.metadata>v.video?'future':v.video-v.metadata>v.maxAge?'stale':'usable'}];
    case 'spacing': {
      const spacing=v.footprint*(1-v.overlap/100);
      if(spacing<=0) throw new Error('spacing');
      return [{spacingM:spacing,passes:Math.ceil(v.distance/spacing)+1}];
    }
    case 'gnss': {
      const degrees=Math.floor(v.raw/100),minutes=v.raw-degrees*100;
      if(minutes>=60 || degrees+minutes/60>90) throw new Error('latitude');
      return [{degrees,minutes,decimalDegrees:degrees+minutes/60}];
    }
    case 'letterbox': return [{scale:1/3,paddingY:140,originalY:(v.modelY-140)*3,inImage:v.modelY>=140&&v.modelY<=500}];
    case 'metrics': return [{precision:v.tp+v.fp ? v.tp/(v.tp+v.fp):null,recall:v.tp+v.fn?v.tp/(v.tp+v.fn):null}];
    case 'deadzone': if(v.zone<0||v.zone>=1) throw new Error('zone'); return [{output:Math.abs(v.axis)<=v.zone?0:Math.sign(v.axis)*(Math.abs(v.axis)-v.zone)/(1-v.zone)}];
    case 'spike': return [{mean:v.peak/v.samples,min:v.samples===1?v.peak:0,max:v.peak}];
    case 'cosine': if(v.x===0&&v.y===0) throw new Error('zero'); return [{cosineToQuery1_0:v.x/Math.hypot(v.x,v.y)}];
    default: throw new Error('Unknown model');
  }
}
export const guides = {
  queue:['매 틱 입력 → 용량 초과분 폐기 → 소비 순서의 6틱 모형입니다. 입력·처리율을 바꿔 누적 폐기량을 비교하세요. 실제 스레드풀/Dispatcher 동작의 재현은 아닙니다.','Six ticks: enqueue, discard overflow, then consume. Compare drops as rates change. This is not a thread-pool or Dispatcher implementation.'],
  timer:['작업 후 대기하는 fixed-delay 모형입니다. 기준 시각과 실제 시작 시각의 차이를 비교하세요.','Fixed-delay model: compare target times with start times after work plus waiting.'],
  deadline:['마감 시간 이후에도 원래 동작은 실행될 수 있습니다. 정확히 같은 시각이면 완료와 timeout의 경쟁입니다.','Work may execute despite timeout. Equal completion and deadline times represent a race.'],
  frame:['3바이트 헤더와 길이 지정 본문을 가정합니다. 남은 바이트와 다음 프레임으로 넘어갈 초과분을 확인하세요.','Assume a three-byte header and length-prefixed payload. Inspect missing bytes and surplus for the next frame.'],
  memory:['RGBA 4바이트/픽셀, 정렬·네이티브 버퍼·압축 패킷을 제외한 픽셀 메모리만 계산합니다.','RGBA at four bytes/pixel; excludes alignment, native buffers and compressed packets.'],
  pts:['time_base=1/clock을 가정합니다. PTS 값이 같아도 clock이 바뀌면 표시 시각이 달라집니다.','Assume time_base=1/clock. The same PTS can represent different times.'],
  age:['공통 시간축과 이전 값 유지 정책입니다. 미래 값과 오래된 값을 구분하세요.','A shared timeline with hold-last policy. Distinguish future data from stale data.'],
  spacing:['평행선이 구간의 양 끝을 포함하는 단순 모형입니다. 실제 다각형 클리핑·회전·안전 경로는 계산하지 않습니다.','Parallel passes including both interval ends. Does not model polygon clipping, turns or safe paths.'],
  gnss:['북위 표기만 계산합니다. 분은 60 미만, 최종 위도는 90도 이하여야 합니다.','Northern latitude only. Minutes must be below 60 and latitude at most 90°.'],
  letterbox:['1920×1080 → 640×640 letterbox입니다. padding 영역은 실제 영상 밖입니다.','1920×1080 to 640×640 letterbox. Padding lies outside the original image.'],
  metrics:['분모가 0이면 계산 불가(—)로 표시합니다. precision과 recall을 각각 바꿔 보세요.','A zero denominator is undefined (—). Explore precision and recall separately.'],
  deadzone:['입력 [-1,1]에서 중립 영역을 제외한 구간을 다시 [-1,1]로 스케일합니다.','Rescale the region outside the dead zone across [-1,1].'],
  spike:['0으로 된 버킷에 피크가 하나 있다고 가정합니다. 평균과 최대값의 차이를 비교하세요.','Assume one spike in an otherwise zero bucket. Compare mean and maximum.'],
  cosine:['질의 [1,0]과 직접 입력한 2차원 벡터를 비교합니다. 텍스트 임베딩 생성은 아닙니다.','Compare a manual 2D vector against query [1,0]; no text embeddings are generated.'],
};
